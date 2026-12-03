# Learning using a harness

**A personal-tutor setup for coding-agent harnesses. It tests what you already know, plans a path from there, and teaches in small steps with quizzes. Everything is saved into your Obsidian vault, so the next session picks up where you left off.**

![Markdown agents](https://img.shields.io/badge/agents-markdown-black)
![TypeScript tools](https://img.shields.io/badge/tools-TypeScript-3178c6)
![Obsidian](https://img.shields.io/badge/notes-Obsidian-7c3aed)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

Inspired by Eero Alvar's video [How I Use AI to Learn Things](https://www.youtube.com/watch?v=kzcI5F4tGiU). I adapted his setup to my own workflow.

---

## Why

LLMs make learning much easier, but they only become great teachers when they know what *you* already understand. Without that context they either repeat what you know or skip the step you're missing. This repo gives the harness that context and a structured way to teach.

## How a session works

```mermaid
flowchart LR
    P["1 · Probe<br/>graded multiple-choice questions,<br/>binary-searching your knowledge edge"] --> L["2 · Plan<br/>prerequisite DAG,<br/>facts checked by a sub-agent"]
    L --> T["3 · Teach<br/>small reasoning steps,<br/>checkpoint quizzes"]
    T -->|"progress logged<br/>to the vault"| P
```

1. **Probe** tests you to find how much you already know, so the curriculum starts at the right place.
2. **Plan** lays out the exact path the tutor will take, as a Mermaid prerequisite graph rendered in Obsidian.
3. **Teach** covers the plan with short quizzes along the way, to check you've actually understood and not just read it.

## What's inside

| Folder | Contents |
|---|---|
| [`agents/`](agents/) | `personal-tutor` (the orchestrator) and its sub-agents: `fact-checker` checks claims before they're taught, `mermaid-maker` draws the plan diagrams, and `svg-maker` handles geometric and annotated figures |
| [`skills/`](skills/) | `probe`, `plan`, `teach` and `visualise`, one per phase |
| [`extensions/`](extensions/) | TypeScript tools: `quiz.ts` generates and scores probe questions, including a confidence rating and the misconception behind each wrong option; `md-log.ts` logs sessions to markdown; `visual-tools/dag-builder.ts` builds the prerequisite graph |

## Setup

I keep the three folders in my learning Obsidian vault, because:

- The vault already shows the harness how much I know about a topic.
- Each session writes its questions and teaching material to a new markdown file, so I can review it later.
- Obsidian renders the equations, which matters when learning STEM.
- Progress is saved across context windows, so the tutor adapts to my learning style next time.

To use it, copy `agents/`, `skills/` and `extensions/` into your vault (or any project folder) and start your harness from the terminal in that folder. Then say something like "tutor me on Fourier transforms".

The extensions run with [`tsx`](https://github.com/privatenumber/tsx), for example:

```bash
npx tsx extensions/quiz.ts score --answer B --json '<ProbeQuestion>'
```

## License

[MIT](LICENSE)
