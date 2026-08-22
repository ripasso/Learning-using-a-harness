/**
 * Obsidian session logging for the Personal Tutor harness.
 * Writes markdown notes under 07_Tutor/sessions/ with YAML frontmatter.
 *
 * Usage (from vault root):
 *   npx tsx extensions/md-log.ts init --topic "binary search"
 *   npx tsx extensions/md-log.ts append --session 2026-08-15-binary-search --section probe --body "..."
 */

import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const VAULT_ROOT = join(import.meta.dirname, "..");
const SESSIONS_DIR = join(VAULT_ROOT, "07_Tutor", "sessions");
const ASSETS_DIR = join(VAULT_ROOT, "05_Assets", "tutor");

export type SessionStatus =
  | "probing"
  | "planning"
  | "teaching"
  | "paused"
  | "complete";

export interface SessionMeta {
  type: "tutor-session";
  topic: string;
  status: SessionStatus;
  started: string;
  edge_concept?: string;
  probe_score?: number;
  current_node?: string;
  tags: string[];
}

export interface SessionInit {
  topic: string;
  goal?: string;
  relatedNotes?: string[];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function yamlEscape(value: string): string {
  return value.includes(":") || value.includes('"')
    ? `"${value.replace(/"/g, '\\"')}"`
    : value;
}

export function sessionFilename(topic: string, date = today()): string {
  return `${date}-${slugify(topic)}.md`;
}

export function sessionPath(topic: string, date = today()): string {
  return join(SESSIONS_DIR, sessionFilename(topic, date));
}

function frontmatter(meta: SessionMeta): string {
  const lines = [
    "---",
    "type: tutor-session",
    `topic: ${yamlEscape(meta.topic)}`,
    `status: ${meta.status}`,
    `started: ${meta.started}`,
  ];
  if (meta.edge_concept) lines.push(`edge_concept: ${yamlEscape(meta.edge_concept)}`);
  if (meta.probe_score != null) lines.push(`probe_score: ${meta.probe_score}`);
  if (meta.current_node) lines.push(`current_node: ${yamlEscape(meta.current_node)}`);
  lines.push(`tags: [${meta.tags.join(", ")}]`);
  lines.push("---");
  return lines.join("\n");
}

export async function ensureDirs(): Promise<void> {
  await mkdir(SESSIONS_DIR, { recursive: true });
  await mkdir(ASSETS_DIR, { recursive: true });
}

/** Create a new session note. Returns absolute path. */
export async function initSession(init: SessionInit): Promise<string> {
  await ensureDirs();
  const path = sessionPath(init.topic);
  if (existsSync(path)) return path;

  const meta: SessionMeta = {
    type: "tutor-session",
    topic: init.topic,
    status: "probing",
    started: today(),
    tags: ["tutor"],
  };

  const related =
    init.relatedNotes?.length ?
      `\n## Related vault notes\n${init.relatedNotes.map((n) => `- [[${n}]]`).join("\n")}\n`
    : "";

  const body = [
    frontmatter(meta),
    "",
    `# Tutor session: ${init.topic}`,
    "",
    init.goal ? `**Goal:** ${init.goal}` : "",
    "",
    "## Probe results",
    "_Pending_",
    "",
    "## Learning path",
    "_Pending_",
    "",
    "## Fact checks",
    "",
    "## Teaching log",
    related,
    "## Related",
    "- [[agents/personal-tutor]]",
    "",
  ]
    .filter(Boolean)
    .join("\n");

  await writeFile(path, body, "utf8");
  return path;
}

/** Replace content under a ## section heading. */
export async function updateSection(
  path: string,
  section: string,
  content: string
): Promise<void> {
  const heading = `## ${section}`;
  const text = await readFile(path, "utf8");
  const regex = new RegExp(
    `(^## ${escapeRegex(section)}\\n)([\\s\\S]*?)(?=\\n## |\\n---|$)`,
    "m"
  );

  if (!regex.test(text)) {
    await appendFile(path, `\n${heading}\n${content}\n`, "utf8");
    return;
  }

  const updated = text.replace(regex, `$1${content.trim()}\n\n`);
  await writeFile(path, updated, "utf8");
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Patch frontmatter fields without rewriting the whole note. */
export async function patchFrontmatter(
  path: string,
  patch: Partial<SessionMeta>
): Promise<void> {
  let text = await readFile(path, "utf8");
  if (!text.startsWith("---")) return;

  const end = text.indexOf("\n---", 4);
  const fm = text.slice(4, end);
  const rest = text.slice(end + 4);

  let updated = fm;
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || key === "type" || key === "tags") continue;
    const line =
      typeof value === "number" ?
        `${key}: ${value}`
      : `${key}: ${yamlEscape(String(value))}`;
    const keyRegex = new RegExp(`^${key}:.*$`, "m");
    updated =
      keyRegex.test(updated) ?
        updated.replace(keyRegex, line)
      : `${updated}\n${line}`;
  }

  await writeFile(path, `---\n${updated}\n---${rest}`, "utf8");
}

/** Append a teaching node block. */
export async function logNode(
  path: string,
  node: {
    label: string;
    status: "complete" | "reteaching";
    stepsDelivered: number;
    quizScore: string;
    backlinks?: string[];
    notes?: string;
  }
): Promise<void> {
  const block = [
    `## Node: ${node.label}`,
    "",
    `**Status:** ${node.status}`,
    `**Steps delivered:** ${node.stepsDelivered}`,
    `**Quiz:** ${node.quizScore}`,
    node.backlinks?.length ?
      `**Backlinks added:** ${node.backlinks.map((b) => `[[${b}]]`).join(", ")}`
    : "",
    node.notes ? `**Notes:** ${node.notes}` : "",
    "",
  ]
    .filter(Boolean)
    .join("\n");

  await appendFile(path, `\n${block}`, "utf8");
}

/** Embed a Mermaid diagram into the Learning path section. */
export async function embedMermaid(path: string, mermaid: string): Promise<void> {
  const fenced = ["```mermaid", mermaid.trim(), "```"].join("\n");
  await updateSection(path, "Learning path", fenced);
}

// --- CLI ---
async function main(): Promise<void> {
  const [, , cmd, ...args] = process.argv;

  if (cmd === "init") {
    const topicIdx = args.indexOf("--topic");
    const topic = topicIdx >= 0 ? args[topicIdx + 1] : undefined;
    if (!topic) {
      console.error("Usage: md-log.ts init --topic <topic>");
      process.exit(1);
    }
    const p = await initSession({ topic });
    console.log(p);
    return;
  }

  if (cmd === "append") {
    const sessionIdx = args.indexOf("--session");
    const sectionIdx = args.indexOf("--section");
    const bodyIdx = args.indexOf("--body");
    const session = sessionIdx >= 0 ? args[sessionIdx + 1] : undefined;
    const section = sectionIdx >= 0 ? args[sectionIdx + 1] : undefined;
    const body = bodyIdx >= 0 ? args[bodyIdx + 1] : undefined;
    if (!session || !section || !body) {
      console.error(
        "Usage: md-log.ts append --session <file.md> --section <name> --body <text>"
      );
      process.exit(1);
    }
    const path = join(SESSIONS_DIR, session.endsWith(".md") ? session : `${session}.md`);
    await updateSection(path, section, body);
    console.log(`Updated ${path} → ## ${section}`);
    return;
  }

  console.log(`Obsidian tutor logger
Commands:
  init    --topic <topic>
  append  --session <file> --section <name> --body <markdown>`);
}

const isDirectRun =
  process.argv[1]?.endsWith("md-log.ts") ||
  process.argv[1]?.includes("md-log.ts");

if (isDirectRun) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
