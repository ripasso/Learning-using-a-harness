---
name: plan
description: >-
  Phase 2 of the Personal Tutor harness. Build a prerequisite DAG learning path,
  verify facts with sub-agents, and embed Mermaid plans in Obsidian. Use after
  probing or when restructuring an existing learning path.
---

# Planning Skill

Turn probe results into a **verified, ordered learning path** (DAG). The main model must reason through structure before teaching.

**Orchestrator:** [[agents/personal-tutor]]  
**Prerequisite:** [[skills/probe]] completed (or user-stated level)

---

## Inputs

```yaml
topic: string
edge_concept: string
gap_concepts: string[]
probe_score: number
goal: intuition | exam | project | reference
time_budget: optional   # minutes per session
```

---

## Planning workflow

### Step 1 — Reason about prerequisites

1. List concepts from `gap_concepts` → `topic`.
2. Add **implicit** prerequisites the probe may have missed (consult `02_Areas/` notes).
3. Assign each node:
   - `id` (slug)
   - `label` (display name)
   - `estimated_minutes`
   - `vault_links` (existing `[[notes]]` if any)

### Step 2 — Build the DAG

- Nodes = teachable units (one quiz per node minimum)
- Directed edges = **hard** prerequisites only
- Must be acyclic; use [[extensions/visual-tools/dag-builder.ts]] to validate

**Topological order** = teaching order.

### Step 3 — Delegate visualization

Pass structured nodes/edges to [[agents/mermaid-maker]]. Embed returned Mermaid in session note under `## Learning path`.

### Step 4 — Fact-check the plan

Extract factual claims from node labels and descriptions. Send to [[agents/fact-checker]]:

- Definitions in node labels
- "Requires X before Y" assertions
- Formulas or complexity statements

Revise nodes with `corrected` or `uncertain` verdicts before showing the user.

### Step 5 — Present and confirm

Show the user:

1. Mermaid DAG (or text list if they prefer)
2. Estimated path length
3. Which vault notes will be linked or extended

Ask: **"Skip anything you know? Focus anywhere first?"** Adjust DAG (`skipped` status on nodes).

Log final plan via [[extensions/md-log.ts]].

---

## DAG design principles

| Do | Don't |
|----|-------|
| 5–10 nodes per session scope | 20-node mega-graphs |
| One clear outcome per node | Combine unrelated skills |
| Mark probe edge node in diagram | Restart from zero without reason |
| Link to existing vault notes | Duplicate full note content in plan |

---

## Example plan excerpt

**Topic:** Binary search  
**Edge:** understands sorted invariant, weak on midpoint

```yaml
nodes:
  - id: midpoint
    label: Choosing the midpoint
    estimated_minutes: 8
    vault_links: ["[[sorting and searchin algos]]"]
  - id: halving
    label: Eliminating half the space
    estimated_minutes: 10
  - id: trace
    label: Hand-tracing an example
    estimated_minutes: 12
  - id: edge_cases
    label: Empty, single-element, not found
    estimated_minutes: 10
edges:
  - { from: midpoint, to: halving }
  - { from: halving, to: trace }
  - { from: trace, to: edge_cases }
```

---

## Sub-agent discipline

| Task | Owner |
|------|-------|
| What to teach and in what order | Main tutor (this skill) |
| Mermaid syntax and layout | [[agents/mermaid-maker]] |
| Claim verification | [[agents/fact-checker]] |
| DAG cycle detection | [[extensions/visual-tools/dag-builder.ts]] |

The main tutor **must** read fact-check results and adjust the plan—it cannot blindly paste sub-agent output.

---

## Handoff to teaching

When the user approves the plan:

1. Set first `current` node in session frontmatter
2. Load [[skills/teach]] with the ordered node list
3. Keep the Mermaid diagram updated (`done`, `current`, `pending` classes) as nodes complete

## Related

- [[skills/probe]] — previous phase
- [[skills/teach]] — next phase
- [[skills/visualise]] — diagram conventions
- [[agents/mermaid-maker]]
- [[agents/fact-checker]]
