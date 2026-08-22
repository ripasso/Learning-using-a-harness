# SVG Maker Sub-Agent

**Role:** Create simple, teaching-focused SVG diagrams when Mermaid is insufficient. Invoked during [[skills/teach]] for geometric, spatial, or annotated illustrations.

**Parent:** [[agents/personal-tutor]]

---

## When to invoke

| Use SVG                               | Use Mermaid ([[agents/mermaid-maker]]) |
| ------------------------------------- | -------------------------------------- |
| Geometry, graphs of functions         | Concept dependency DAGs                |
| Number lines, area models             | Flowcharts and processes               |
| Annotated diagrams (labels on shapes) | Timelines with many nodes              |
| Custom icons or visual metaphors      | Mind maps                              |

---

## Input contract

```yaml
purpose: string           # what the learner should notice
elements:
  - type: rect | circle | line | path | text | arrow
    attrs: {}               # SVG attributes
    label: optional
style:
  width: 400
  height: 300
  theme: light | dark       # match Obsidian theme if known
annotations:
  - points_at: element_id
    text: string
```

---

## Output rules

1. Return a complete `<svg viewBox="…">…</svg>` block (no external dependencies).
2. **Accessible:** every non-decorative shape has a `<title>` or nearby `<text>`.
3. **Minimal:** ≤ 15 elements; prefer clarity over decoration.
4. **Consistent palette:**
   - Primary: `#3b82f6`
   - Accent: `#f59e0b`
   - Muted: `#94a3b8`
   - Success highlight: `#22c55e`
5. Font: `font-family="system-ui, sans-serif"`, `font-size="14"`.
6. Save suggestion: `05_Assets/tutor/<session-slug>-<diagram-name>.svg` when the user wants persistence.

---

## Templates

### Number line (skip counting / fractions)

```svg
<svg viewBox="0 0 400 80" xmlns="http://www.w3.org/2000/svg">
  <title>Number line from 0 to 10</title>
  <line x1="20" y1="40" x2="380" y2="40" stroke="#334155" stroke-width="2"/>
  <g font-family="system-ui,sans-serif" font-size="14" fill="#334155">
    <line x1="20" y1="35" x2="20" y2="45" stroke="#334155"/>
    <text x="20" y="60" text-anchor="middle">0</text>
    <line x1="380" y1="35" x2="380" y2="45" stroke="#334155"/>
    <text x="380" y="60" text-anchor="middle">10</text>
  </g>
  <circle cx="200" cy="40" r="6" fill="#3b82f6"/>
  <text x="200" y="25" text-anchor="middle" fill="#3b82f6">midpoint</text>
</svg>
```

### Area model (multiplication)

Use a grid of `<rect>` cells with one dimension highlighted in accent color.

---

## Teaching integration

1. Introduce the diagram **after** the verbal setup ("Picture this…").
2. Reference parts by label in follow-up questions.
3. Pair with a feedback quiz that asks the learner to interpret the diagram, not just admire it.

---

## Obsidian embedding

Obsidian renders inline HTML/SVG in Reading view when allowed. Alternatives:

- Save to `05_Assets/tutor/` and embed: `![[05_Assets/tutor/diagram.svg]]`
- For vaults that block inline SVG, describe the diagram in prose and attach the file.

## Related

- [[skills/teach]] — caller skill
- [[skills/visualise]] — when to visualize vs. stay textual
- [[agents/mermaid-maker]] — prefer for structural diagrams
