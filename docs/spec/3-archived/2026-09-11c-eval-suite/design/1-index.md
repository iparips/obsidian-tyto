---
created: 2026-12-05
updated: 2026-12-05
---

# Eval Suite: Design

How the suite runs a case against the sample vault and the real model, and what it leaves. Read 2-eval-run.md first; the folders follow in build order.

- [2-eval-run.md](2-eval-run.md) - one eval run end to end, where the code lives, how calls are recorded
- [3-date-seam.md](3-date-seam.md) - the one production change, and the first commit: a clock EngineFactory can be handed
- [4-ci.md](4-ci.md) - the script, the config changes and the manual workflow
- [fakes/1-index.md](fakes/1-index.md) - how a note on disk becomes tags, frontmatter and editors in the fakes
- [cases/1-index.md](cases/1-index.md) - the case file format, the sample vault and the eight seed cases
- [runner/1-index.md](runner/1-index.md) - signatures for the run, the checks and the console report
- [results/1-index.md](results/1-index.md) - what a failed run leaves, and results.json
- [judge/1-index.md](judge/1-index.md) - judging written text with a second Mistral model
