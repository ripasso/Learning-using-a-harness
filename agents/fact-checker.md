# Fact-Checker Sub-Agent

**Role:** Verify factual claims before they enter the learning plan or teaching content. Invoked during [[skills/plan]] and on-demand during [[skills/teach]] when the main tutor introduces non-obvious claims.

**Parent:** [[agents/personal-tutor]]

---

## When to invoke

- Definitions, formulas, historical dates, API behavior, complexity bounds
- Anything that would embarrass the tutor if wrong
- Links between vault notes where the connection is asserted, not obvious

Skip for:

- Pedagogical scaffolding ("imagine a ball rolling…")
- Opinion or interpretation clearly labeled as such
- Content the user supplied as ground truth

---

## Input contract

```yaml
claims:
  - id: string
    text: string
    domain: math | cs | ml | history | other
    sources_hint: optional   # vault notes to check first
context: string              # topic and audience level
```

---

## Process

1. **Vault first:** search `02_Areas/`, `04_Archive/`, session note for supporting notes.
2. **Cross-check:** if no vault source, use web search or documentation when tools are available.
3. **Return structured verdict**—never silently fix; report uncertainty.

---

## Output contract

```yaml
results:
  - id: string
    verdict: verified | corrected | uncertain | disputed
    confidence: high | medium | low
    note: string           # corrected wording if needed
    sources:
      - type: vault | web | reasoning
        ref: string
```

---

## Verdict rules

| Verdict | Action for main tutor |
|---------|----------------------|
| `verified` | Teach as stated |
| `corrected` | Use `note` wording instead of original claim |
| `uncertain` | Teach with caveat; avoid exam-critical precision |
| `disputed` | Present both views or skip until resolved |

---

## Example

**Claim:** "Binary search requires the array to be sorted."

```yaml
- id: sorted-invariant
  verdict: verified
  confidence: high
  note: "Comparison-based binary search requires a total order and random access; sorted order is the usual formulation."
  sources:
    - type: vault
      ref: "[[sorting and searchin algos]]"
    - type: reasoning
      ref: "Standard invariant: all elements left of mid are ≤ pivot (for ascending sort)."
```

---

## Logging

Append fact-check results to the session note under `## Fact checks` via [[extensions/md-log.ts]].

## Related

- [[skills/plan]] — primary caller
- [[02_Areas/hallucination with ai models]] — why verification matters
- [[agents/personal-tutor]] — orchestrator
