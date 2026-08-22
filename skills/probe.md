---
name: probe
description: >-
  Phase 1 of the Personal Tutor harness. Binary-search the user's knowledge
  with graded multiple-choice questions to find their knowledge edge. Use when
  starting a tutoring session or recalibrating after a long gap.
---

# Probing Skill

Map the user's **knowledge edge** before teaching. Material must sit just beyond what they already know—not too easy, not too hard.

**Orchestrator:** [[agents/personal-tutor]]

---

## Goal

Produce:

```yaml
edge_concept: string       # last concept answered confidently
gap_concepts: string[]     # shaky prerequisites between edge and target
probe_score: number        # 0.0–1.0 estimated mastery of target topic
confidence: high | medium | low
```

Log via [[extensions/md-log.ts]] → `## Probe results`.

---

## Binary search algorithm

1. **Decompose** the target topic into a sorted difficulty ladder (5–9 rungs). Use vault notes in `02_Areas/` when available.
2. **Start at the middle rung** with a graded MCQ.
3. **Branch:**
   - Correct + high confidence → move **up** (harder rung)
   - Wrong or hesitant → move **down** (easier rung)
4. **Stop** when:
   - User passes rung *n* and fails rung *n+1* → edge = rung *n*
   - Three consecutive same-level outcomes → narrow band confirmed
   - User requests stop (log partial map)
5. **Fill gaps:** between edge and target, list prerequisites user missed on the way up.

Typical session: **4–7 questions**, ~5 minutes.

---

## Question design

Use [[extensions/quiz.ts]] types `ProbeQuestion`.

### Grading scale (4 options)

| Label | Meaning | Example stem pattern |
|-------|---------|----------------------|
| A | Novice / wrong track | Common misconception |
| B | Partial | Vague or incomplete |
| C | Solid | Correct for this rung |
| D | Expert nuance | Correct but beyond this rung |

**Scoring a response:**

- **C or D** on first try → treat rung as **passed** (D suggests edge may be higher)
- **B** → **partial**; ask one follow-up free-response before deciding
- **A** → **failed** rung

### Question quality rules

- One concept per question
- Stem ≤ 2 sentences; options ≤ 12 words each
- Plausible distractors (not joke answers)
- No trick wording; test understanding, not reading comprehension

---

## MCQ presentation format

Math in the stem/options uses **LaTeX** (`$...$` inline, `$$...$$` display) for Obsidian's MathJax renderer — not plain-text/unicode math.

```markdown
### Probe 3/5 — [Concept name]

[Stem question, e.g. If $a = \sigma(z)$ and $z = wx + b$, what is $\partial C/\partial w$?]

A) …
B) …
C) …
D) …

> Reply with the letter. Add a sentence on confidence (sure / shaky / guessing) if you like.
```

**Log immediately:** append this formatted question to the session note's `## Probe results` (via `md-log.ts`) the moment it is asked — not after the probe phase ends. Update the same entry with the user's answer and verdict once they respond.

---

## Example probe ladder (binary search)

| Rung | Concept |
|------|---------|
| 1 | What "search" means in an array |
| 2 | Linear scan invariant |
| 3 | Why sorted order helps |
| 4 | Midpoint and half-interval |
| 5 | Full binary search trace |
| 6 | Edge cases & complexity |

User passes 3, fails 4 → `edge_concept: "Why sorted order helps"`, gaps: midpoint selection, half-interval reasoning.

---

## Recalibration triggers

Re-run a **mini-probe** (2 questions) when:

- User fails two teaching quizzes in a row
- User says "I already know this" or "too basic"
- Session resumed after > 7 days (`status: paused`)

---

## Handoff to planning

When probing completes, tell the user:

1. Where their edge is (plain language)
2. What the plan will cover first
3. Load [[skills/plan]] with `edge_concept`, `gap_concepts`, `probe_score`

## Related

- [[extensions/quiz.ts]] — question types and scoring
- [[skills/plan]] — next phase
- [[agents/personal-tutor]] — session orchestration
