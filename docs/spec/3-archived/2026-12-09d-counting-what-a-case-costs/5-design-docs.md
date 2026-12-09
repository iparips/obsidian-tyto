---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Docs

The developer docs this change makes stale, and the text each takes. Build step 6 applies them.

## docs/developer/evals/3-how-a-run-works.md

The Where It Lives table gains a row after report, with the column padding redone:

```markdown
| spend                         | Each run's and case's tokens, calls, model time, refusals and cost     |
```

Step 6 of One Run, Start To End becomes:

```markdown
6. When the turn ends, the driver records the tool calls, each marked where the harness refused it, every provider call with its time and usage, the notes before and after, and the plugin's transcript, built as the panel's copy button builds it.
```

## docs/developer/evals/2-running-the-suite.md

Line 31 becomes:

```markdown
Each log reads on its own: the case's test intent and rationale, what it was given, the utterance, a table of every assertion with what broke first, what the run spent and the refusals it met, and the vault diff.
```

In line 29, the sentence on summary.md becomes:

```markdown
`summary.md` holds them as markdown: the totals, the median first answer and output rate across every call in the run, what every run spent between them, then per group a verdict table and a spend table naming each case's median and highest tokens, calls and model time, its refusals by kind and, for a priced model, its cost, then every broken assertion.
```

## docs/developer/evals/6-investigating-a-failure.md

The results.json and run-N.md bullets at lines 10 and 11 become:

```markdown
- results.json: each case's verdict, pass rate and issue line, each failed run's broken assertions, and its spend: median and highest per figure, refusals by kind, and every run's own figures. It is rewritten after every case, and finishedAt stays null until the last one finishes, so a suite stopped part way still has every case that finished.
- <group>/<case>/run-N.md: one run, passed or not, written as it ends. It holds the test intent, the rationale, the given, the utterance, a Pass table of every assertion with the broken ones first, what the run spent and the refusals it met, and the vault diff.
```
