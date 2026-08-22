---
name: teach
description: >-
  Phase 3 of the Personal Tutor harness. Deliver concepts in small reasoning
  steps with periodic feedback quizzes. Use during active tutoring after
  probing and planning are complete.
---

# Teaching Skill

Deliver material in **small, logical reasoning steps**. Pause for **feedback quizzes** to confirm internalization and recalibrate progress.

**Orchestrator:** [[agents/personal-tutor]]  
**Prerequisite:** [[skills/plan]] approved DAG

---

## Teaching loop

For each DAG node in order:

```
SETUP → STEP × N → CHECKPOINT QUIZ → (pass → next node | fail → reteach)
```

---

## Reasoning step format

Each step is one atomic move in a chain of thought. Maximum **3–4 sentences** per step.

### Template

Math uses **LaTeX** (`$...$` inline, `$$...$$` display) for Obsidian's MathJax renderer — not plain-text/unicode math.

```markdown
**Step [n]/[total] — [micro-goal]**

[Claim]: …
[Because]: …
[So]: …

→ [One-sentence takeaway]
```

### Example (binary search, halving step)

**Step 2/4 — Shrinking the search space**

**Claim:** After comparing the target to the middle element, we can ignore half the array.  
**Because:** If the array is sorted ascending and the target is larger than the middle, every element at or left of mid is too small.  
**So:** The next search only runs on the right sub-array.

→ Each comparison removes half the remaining candidates.

---

## Chunking rules

| Rule | Value |
|------|-------|
| Steps before checkpoint quiz | 3–5 |
| New vocabulary per step | ≤ 1 term |
| Examples per step | 1 (worked example spans ≤ 2 steps) |
| Forward references | Avoid; if needed, flag "we'll justify later" |

After each step, optionally ask a **micro-prompt** ("In one phrase, what did we eliminate?")—lighter than a full quiz.

---

## Feedback quizzes

Use [[extensions/quiz.ts]] type `FeedbackQuestion` at checkpoints.

**Log immediately:** append each checkpoint question to the session note's current `## Node: …` block (via `md-log.ts`) the moment it is asked, then update with the result once scored.

### Pass criteria

- **≥ 1 correct** on 2-question checkpoint, OR
- **≥ 2/3** on 3-question checkpoint

Partial credit: if user explains reasoning but picks wrong letter, accept if reasoning shows the right invariant.

### Fail path

1. Identify which **step** the error traces to
2. Reteach that step with a **different example** (not repeated prose)
3. Run an **easier** quiz (2 options, or free response with hints)
4. Do **not** advance DAG node until pass

---

## Quiz types at checkpoints

| Type | When |
|------|------|
| `recall` | Definition or formula just introduced |
| `apply` | New numbers/context, same structure |
| `predict` | "What happens next in the trace?" |
| `connect` | Link to prior node or vault note |

Rotate types; never three identical `recall` quizzes in a row.

---

## Active application

Every node must include at least one **do-something** prompt:

- Trace an example by hand
- Predict output before revealing
- Explain to an imaginary peer
- Fix a deliberate bug in a snippet

For code/math topics, prefer small executable or traceable examples over abstract prose.

---

## Visualization

When a step benefits from a diagram:

1. Try vault assets or Mermaid inline (quick)
2. Else invoke [[agents/svg-maker]] for spatial/geometric figures
3. Quiz should reference the diagram when used

See [[skills/visualise]] for decision criteria.

---

## Obsidian logging

After each node, append to session note via [[extensions/md-log.ts]]:

```markdown
## Node: [label]

**Status:** complete | reteaching
**Steps delivered:** n
**Quiz:** 2/3 pass
**Backlinks added:** [[note-a]], [[note-b]]
**Notes:** (misconceptions observed)
```

Create or update permanent notes in `02_Areas/` only when the user wants persistence beyond the session.

---

## Session pacing signals

| User signal | Tutor action |
|-------------|--------------|
| "Too slow" | Compress steps; skip micro-prompts |
| "Too fast" | Add apply/predict quizzes |
| "Got it" before quiz | Still run 1-question checkpoint |
| Long silence | Offer hint tier 1, not full answer |

---

## Completion

When all DAG nodes are `done`:

1. **Synthesis quiz** spanning 2–3 nodes (integrated, not isolated recall)
2. Session summary with remaining optional depth
3. Set session `status: complete`

If paused mid-node, set `status: paused` with `current_node` in frontmatter.

## Related

- [[skills/probe]] — calibration source
- [[skills/plan]] — node order and prerequisites
- [[extensions/quiz.ts]]
- [[extensions/md-log.ts]]
- [[agents/svg-maker]]
