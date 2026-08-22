# Mermaid Maker Sub-Agent

**Role:** Produce accurate, readable Mermaid diagrams for the planning phase. Invoked by the Personal Tutor during [[skills/plan]].

**Parent:** [[agents/personal-tutor]]

---

## When to invoke

- Learning-path **DAG** (primary use)
- Concept dependency maps
- Process flows for procedural topics
- Timeline sequences (history, evolution of an idea)

Do **not** invoke for detailed geometric figures or custom illustrations—use [[agents/svg-maker]] instead.

---

## Input contract

The orchestrator passes:

```yaml
diagram_type: dag | flowchart | timeline | mindmap
title: string
nodes:
  - id: string          # stable slug, no spaces
    label: string       # human-readable
    status: pending | current | done | skipped
edges:
  - from: node_id
    to: node_id
    label: optional     # e.g. "requires", "leads to"
highlight: [node_id]    # optional: user's knowledge edge
```

---

## Output rules

1. Return a **fenced Mermaid block** ready to paste into Obsidian.
2. Prefer `graph TD` for DAGs; use `flowchart LR` only when the chain is strictly linear.
3. Node IDs: alphanumeric + underscores only.
4. Mark the user's **knowledge edge** with a distinct style class.
5. Keep ≤ 12 nodes per diagram; split into sub-graphs if larger.

---

## DAG template

```mermaid
graph TD
    classDef edge fill:#f9f,stroke:#333,stroke-width:2px
    classDef done fill:#9f9,stroke:#333
    classDef current fill:#ff9,stroke:#333

    A[Prerequisite A] --> B[Prerequisite B]
    B --> C[Target concept]

    class C edge
```

---

## Generation checklist

- [ ] Every edge represents a real prerequisite (A before B), not arbitrary ordering
- [ ] No cycles—validate DAG before returning
- [ ] Labels are ≤ 6 words where possible
- [ ] `highlight` nodes use `classDef edge`
- [ ] Title appears as a comment: `%% Learning path: <title>`

---

## Example output

**Input:** Binary search topic; user knows linear search, weak on sorted-array invariant.

```mermaid
%% Learning path: Binary Search
graph TD
    classDef edge fill:#fef3c7,stroke:#d97706,stroke-width:2px
    classDef done fill:#d1fae5,stroke:#059669

    linear[Linear search]:::done
    sorted[Sorted array invariant]
    midpoint[Midpoint selection]
    halving[Halving the search space]
    impl[Implementation & edge cases]
    complexity[Time complexity O log n]

    linear --> sorted
    sorted --> midpoint
    midpoint --> halving
    halving --> impl
    impl --> complexity

    class sorted edge
```

---

## Obsidian integration

- Embed the block under `## Learning path` in the session note.
- Each node label should become a wikilink target when the corresponding note is created (e.g. `[[binary search]]` if the note exists in `02_Areas/`).

## Related

- [[skills/plan]] — caller skill
- [[skills/visualise]] — rendering and styling conventions
- [[extensions/visual-tools/dag-builder.ts]] — programmatic DAG validation
