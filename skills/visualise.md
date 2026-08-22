---
name: visualise
description: >-
  Visual planning and teaching aid for the Personal Tutor harness. Choose between
  Mermaid DAGs, inline diagrams, and SVG; embed in Obsidian session notes. Use
  during planning and teaching phases when structure or geometry helps learning.
---

# Visualise Skill

Offload **layout and diagram mechanics** to tools and sub-agents so the tutor focuses on pedagogy.

**Used by:** [[skills/plan]], [[skills/teach]]

---

## Decision matrix

| Need | Tool | Owner |
|------|------|-------|
| Prerequisite DAG, flow, timeline | Mermaid `graph` / `flowchart` | [[agents/mermaid-maker]] |
| Geometry, plots, annotated figures | SVG | [[agents/svg-maker]] |
| Quick inline structure in chat | Mermaid in fenced block | Main tutor |
| Validate DAG before render | TypeScript helper | [[extensions/visual-tools/dag-builder.ts]] |
| Persist diagram | Obsidian embed | [[extensions/md-log.ts]] |

**Default:** Mermaid for structure, SVG for space/geometry.

---

## Obsidian + Mermaid conventions

### Fenced block

````markdown
```mermaid
graph TD
    A --> B
```
````

Obsidian renders this natively in Reading view (core Mermaid support).

### Session note placement

| Section | Diagram type |
|---------|--------------|
| `## Learning path` | Full DAG from planning |
| `## Node: …` | Optional mini-flow for one concept |
| `## Progress` | Copy of DAG with updated `classDef` statuses |

### Node status styling

Coordinate with [[agents/mermaid-maker]]:

```mermaid
classDef pending fill:#f1f5f9,stroke:#64748b
classDef current fill:#fef3c7,stroke:#d97706,stroke-width:2px
classDef done fill:#d1fae5,stroke:#059669
classDef edge fill:#fce7f3,stroke:#db2777,stroke-width:2px
```

Update classes as [[skills/teach]] progresses—keeps the vault a **living progress map**.

---

## SVG in Obsidian

1. **Inline:** paste `<svg …>` in note (if vault security settings allow HTML).
2. **Asset file:** save under `05_Assets/tutor/` and embed `![[file.svg]]`.
3. **Export:** user can open SVG in browser for presentations.

---

## Progress dashboard (optional)

Append to long sessions:

```mermaid
pie title Session progress
    "Complete" : 3
    "Remaining" : 2
```

Use sparingly—DAG status colors are usually enough.

---

## Anti-patterns

- Diagram before the learner has a verbal hook ("Picture this" comes first)
- Decorative clip-art with no quiz tie-in
- Duplicate: same DAG in Mermaid and SVG
- > 12 nodes without splitting into sub-DAGs

---

## Agent workflow

```mermaid
flowchart LR
    T[Tutor identifies visual need]
    T --> D{Structure or geometry?}
    D -->|structure| M[[agents/mermaid-maker]]
    D -->|geometry| S[[agents/svg-maker]]
    M --> L[[extensions/md-log.ts]]
    S --> L
    L --> V[Obsidian session note]
```

---

## Vault linking

When a diagram node matches an existing note title, use the label form `[[note title]]` inside Mermaid only if Obsidian's Mermaid plugin supports it; otherwise keep plain labels and add wikilinks in prose below the diagram.

## Related

- [[agents/mermaid-maker]]
- [[agents/svg-maker]]
- [[skills/plan]]
- [[skills/teach]]
- [[extensions/visual-tools/dag-builder.ts]]
