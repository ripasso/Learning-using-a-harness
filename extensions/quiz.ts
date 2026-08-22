/**
 * Quiz generation and scoring for Personal Tutor probing & teaching phases.
 *
 * Usage:
 *   npx tsx extensions/quiz.ts probe --json '{"stem":"...","options":[...],"correct":"C","rung":3}'
 *   npx tsx extensions/quiz.ts score --answer B --json '<ProbeQuestion>'
 *   npx tsx extensions/quiz.ts format-checkpoint --json '<FeedbackQuestion[]>'
 */

export type Confidence = "sure" | "shaky" | "guessing";

export type ProbeVerdict = "pass" | "partial" | "fail";

export interface ProbeQuestion {
  id: string;
  rung: number;
  concept: string;
  stem: string;
  options: { key: "A" | "B" | "C" | "D"; text: string }[];
  correct: "A" | "B" | "C" | "D";
  expert?: "A" | "B" | "C" | "D";
  misconception?: Partial<Record<"A" | "B" | "C" | "D", string>>;
}

export interface ProbeResult {
  questionId: string;
  answer: "A" | "B" | "C" | "D";
  confidence?: Confidence;
  verdict: ProbeVerdict;
  rung: number;
  move: "up" | "down" | "stay";
  note?: string;
}

export type FeedbackType = "recall" | "apply" | "predict" | "connect";

export interface FeedbackQuestion {
  id: string;
  type: FeedbackType;
  stem: string;
  options?: { key: string; text: string }[];
  correct: string;
  acceptFreeResponse?: boolean;
  hint?: string;
}

export interface CheckpointResult {
  passed: boolean;
  score: number;
  total: number;
  failedIds: string[];
}

const OPTION_KEYS = ["A", "B", "C", "D"] as const;

export function formatProbeQuestion(q: ProbeQuestion, index: number, total: number): string {
  const opts = q.options
    .map((o) => `${o.key}) ${o.text}`)
    .join("\n");
  return [
    `### Probe ${index}/${total} — ${q.concept}`,
    "",
    q.stem,
    "",
    opts,
    "",
    "> Reply with the letter. Optional: add confidence (sure / shaky / guessing).",
  ].join("\n");
}

export function scoreProbeAnswer(
  q: ProbeQuestion,
  answer: "A" | "B" | "C" | "D",
  confidence?: Confidence
): ProbeResult {
  const isCorrect = answer === q.correct;
  const isExpert = q.expert && answer === q.expert;

  let verdict: ProbeVerdict;
  let move: "up" | "down" | "stay";
  let note: string | undefined;

  if (isCorrect || isExpert) {
    verdict = "pass";
    move = isExpert ? "up" : "up";
    note = isExpert ? "Expert-level answer; edge may be above this rung." : undefined;
  } else if (answer === "B") {
    verdict = "partial";
    move = "stay";
    note = "Partial understanding; follow up before moving.";
  } else {
    verdict = "fail";
    move = "down";
    note = q.misconception?.[answer];
  }

  if (confidence === "guessing" && verdict === "pass") {
    note = (note ? note + " " : "") + "Passed but guessed—confirm with follow-up.";
    move = "stay";
  }

  return {
    questionId: q.id,
    answer,
    confidence,
    verdict,
    rung: q.rung,
    move,
    note,
  };
}

/** Suggest next rung index for binary search probing. */
export function nextRung(
  ladderLength: number,
  currentRung: number,
  lastResult: ProbeResult
): number | null {
  let low = 0;
  let high = ladderLength - 1;
  let mid = currentRung;

  if (lastResult.move === "up") {
    low = currentRung + 1;
  } else if (lastResult.move === "down") {
    high = currentRung - 1;
  } else {
    return currentRung;
  }

  if (low > high) return null;
  mid = Math.floor((low + high) / 2);
  return mid;
}

export function formatFeedbackQuestion(q: FeedbackQuestion): string {
  if (q.options?.length) {
    const opts = q.options.map((o) => `${o.key}) ${o.text}`).join("\n");
    return [`**[${q.type}]** ${q.stem}`, "", opts].join("\n");
  }
  return `**[${q.type}]** ${q.stem}\n\n_(Free response${q.hint ? ` — hint: ${q.hint}` : ""})_`;
}

export function formatCheckpoint(questions: FeedbackQuestion[]): string {
  return questions
    .map((q, i) => `#### Checkpoint ${i + 1}\n\n${formatFeedbackQuestion(q)}`)
    .join("\n\n");
}

export function scoreCheckpoint(
  questions: FeedbackQuestion[],
  answers: Record<string, string>
): CheckpointResult {
  const failedIds: string[] = [];
  let score = 0;

  for (const q of questions) {
    const given = (answers[q.id] ?? "").trim().toUpperCase();
    const expected = q.correct.trim().toUpperCase();
    if (given === expected) {
      score++;
    } else if (!q.acceptFreeResponse) {
      failedIds.push(q.id);
    } else if (given.length >= 3) {
      score += 0.5;
    } else {
      failedIds.push(q.id);
    }
  }

  const total = questions.length;
  const passed =
    (total <= 2 && score >= 1) ||
    (total >= 3 && score >= 2);

  return { passed, score, total, failedIds };
}

export function buildProbeLadder(concepts: string[]): { rung: number; concept: string }[] {
  return concepts.map((concept, i) => ({ rung: i + 1, concept }));
}

// --- CLI ---
async function main(): Promise<void> {
  const [, , cmd, ...args] = process.argv;
  const jsonIdx = args.indexOf("--json");
  const jsonStr = jsonIdx >= 0 ? args[jsonIdx + 1] : undefined;

  if (cmd === "probe" && jsonStr) {
    const q = JSON.parse(jsonStr) as ProbeQuestion;
    console.log(formatProbeQuestion(q, q.rung, q.rung));
    return;
  }

  if (cmd === "score" && jsonStr) {
    const answerIdx = args.indexOf("--answer");
    const answer = (answerIdx >= 0 ? args[answerIdx + 1] : "A") as "A" | "B" | "C" | "D";
    const confIdx = args.indexOf("--confidence");
    const confidence =
      confIdx >= 0 ? (args[confIdx + 1] as Confidence) : undefined;
    const q = JSON.parse(jsonStr) as ProbeQuestion;
    console.log(JSON.stringify(scoreProbeAnswer(q, answer, confidence), null, 2));
    return;
  }

  if (cmd === "format-checkpoint" && jsonStr) {
    const qs = JSON.parse(jsonStr) as FeedbackQuestion[];
    console.log(formatCheckpoint(qs));
    return;
  }

  console.log(`Tutor quiz helpers
Commands:
  probe              --json <ProbeQuestion>
  score              --answer <A-D> [--confidence sure|shaky|guessing] --json <ProbeQuestion>
  format-checkpoint  --json <FeedbackQuestion[]>`);
}

const isDirectRun =
  process.argv[1]?.endsWith("quiz.ts") ||
  process.argv[1]?.includes("quiz.ts");

if (isDirectRun) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
