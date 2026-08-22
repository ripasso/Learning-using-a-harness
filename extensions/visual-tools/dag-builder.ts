/**
 * DAG validation and Mermaid generation helpers for learning-path planning.
 *
 * Usage:
 *   npx tsx extensions/visual-tools/dag-builder.ts validate --json '{"nodes":[...],"edges":[...]}'
 *   npx tsx extensions/visual-tools/dag-builder.ts mermaid --json '...' --title "Binary Search"
 *   npx tsx extensions/visual-tools/dag-builder.ts topo --json '...'
 */

export type NodeStatus = "pending" | "current" | "done" | "skipped" | "edge";

export interface DagNode {
  id: string;
  label: string;
  status?: NodeStatus;
}

export interface DagEdge {
  from: string;
  to: string;
  label?: string;
}

export interface LearningDag {
  nodes: DagNode[];
  edges: DagEdge[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateDag(dag: LearningDag): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set(dag.nodes.map((n) => n.id));

  for (const n of dag.nodes) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(n.id)) {
      errors.push(`Invalid node id "${n.id}" (use alphanumeric + underscore).`);
    }
  }

  for (const e of dag.edges) {
    if (!ids.has(e.from)) errors.push(`Edge from unknown node "${e.from}".`);
    if (!ids.has(e.to)) errors.push(`Edge to unknown node "${e.to}".`);
    if (e.from === e.to) errors.push(`Self-loop on "${e.from}".`);
  }

  const cycle = findCycle(dag);
  if (cycle.length) {
    errors.push(`Cycle detected: ${cycle.join(" → ")}`);
  }

  const roots = dag.nodes.filter(
    (n) => !dag.edges.some((e) => e.to === n.id)
  );
  const leaves = dag.nodes.filter(
    (n) => !dag.edges.some((e) => e.from === n.id)
  );

  if (roots.length === 0 && dag.nodes.length > 0) {
    warnings.push("No root nodes (every node has an incoming edge).");
  }
  if (leaves.length === 0 && dag.nodes.length > 0) {
    warnings.push("No leaf nodes.");
  }
  if (dag.nodes.length > 12) {
    warnings.push(`${dag.nodes.length} nodes — consider splitting into sub-DAGs.`);
  }

  return { valid: errors.length === 0, errors, warnings };
}

function findCycle(dag: LearningDag): string[] {
  const adj = new Map<string, string[]>();
  for (const n of dag.nodes) adj.set(n.id, []);
  for (const e of dag.edges) adj.get(e.from)?.push(e.to);

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];

  function dfs(u: string): string[] {
    visiting.add(u);
    stack.push(u);
    for (const v of adj.get(u) ?? []) {
      if (visited.has(v)) continue;
      if (visiting.has(v)) {
        const start = stack.indexOf(v);
        return stack.slice(start).concat(v);
      }
      const c = dfs(v);
      if (c.length) return c;
    }
    stack.pop();
    visiting.delete(u);
    visited.add(u);
    return [];
  }

  for (const n of dag.nodes) {
    if (!visited.has(n.id)) {
      const c = dfs(n.id);
      if (c.length) return c;
    }
  }
  return [];
}

/** Kahn's algorithm — returns empty array if cycle exists. */
export function topologicalSort(dag: LearningDag): string[] {
  if (!validateDag(dag).valid) return [];

  const inDegree = new Map<string, number>();
  for (const n of dag.nodes) inDegree.set(n.id, 0);
  for (const e of dag.edges) inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);

  const queue = dag.nodes.filter((n) => inDegree.get(n.id) === 0).map((n) => n.id);
  const order: string[] = [];

  const adj = new Map<string, string[]>();
  for (const e of dag.edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    adj.get(e.from)!.push(e.to);
  }

  while (queue.length) {
    const u = queue.shift()!;
    order.push(u);
    for (const v of adj.get(u) ?? []) {
      const d = (inDegree.get(v) ?? 1) - 1;
      inDegree.set(v, d);
      if (d === 0) queue.push(v);
    }
  }

  return order.length === dag.nodes.length ? order : [];
}

const STATUS_CLASS: Record<NodeStatus, string> = {
  pending: "pending",
  current: "current",
  done: "done",
  skipped: "skipped",
  edge: "edge",
};

export function toMermaid(dag: LearningDag, title?: string): string {
  const lines: string[] = [];
  if (title) lines.push(`%% Learning path: ${title}`);
  lines.push("graph TD");

  lines.push("    classDef pending fill:#f1f5f9,stroke:#64748b");
  lines.push("    classDef current fill:#fef3c7,stroke:#d97706,stroke-width:2px");
  lines.push("    classDef done fill:#d1fae5,stroke:#059669");
  lines.push("    classDef skipped fill:#e2e8f0,stroke:#94a3b8,stroke-dasharray:4");
  lines.push("    classDef edge fill:#fce7f3,stroke:#db2777,stroke-width:2px");
  lines.push("");

  const idToNode = new Map(dag.nodes.map((n) => [n.id, n]));

  for (const n of dag.nodes) {
    const safeLabel = n.label.replace(/"/g, "'");
    lines.push(`    ${n.id}["${safeLabel}"]`);
  }

  lines.push("");
  for (const e of dag.edges) {
    const label = e.label ? `|${e.label}|` : "";
    lines.push(`    ${e.from} -->${label} ${e.to}`);
  }

  lines.push("");
  const byStatus = new Map<NodeStatus, string[]>();
  for (const n of dag.nodes) {
    const st = n.status ?? "pending";
    if (!byStatus.has(st)) byStatus.set(st, []);
    byStatus.get(st)!.push(n.id);
  }
  for (const [status, ids] of byStatus) {
    if (ids.length) lines.push(`    class ${ids.join(",")} ${STATUS_CLASS[status]}`);
  }

  return lines.join("\n");
}

// --- CLI ---
async function main(): Promise<void> {
  const [, , cmd, ...args] = process.argv;
  const jsonIdx = args.indexOf("--json");
  const jsonStr = jsonIdx >= 0 ? args[jsonIdx + 1] : undefined;

  if (!jsonStr) {
    console.log(`DAG builder
Commands:
  validate  --json <LearningDag>
  topo      --json <LearningDag>
  mermaid   --json <LearningDag> [--title <title>]`);
    return;
  }

  const dag = JSON.parse(jsonStr) as LearningDag;

  if (cmd === "validate") {
    console.log(JSON.stringify(validateDag(dag), null, 2));
    return;
  }

  if (cmd === "topo") {
    console.log(JSON.stringify(topologicalSort(dag), null, 2));
    return;
  }

  if (cmd === "mermaid") {
    const titleIdx = args.indexOf("--title");
    const title = titleIdx >= 0 ? args[titleIdx + 1] : undefined;
    console.log(toMermaid(dag, title));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}

const isDirectRun =
  process.argv[1]?.endsWith("dag-builder.ts") ||
  process.argv[1]?.includes("dag-builder.ts");

if (isDirectRun) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
