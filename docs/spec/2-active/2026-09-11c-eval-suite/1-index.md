---
created: 2026-09-11
updated: 2026-12-05
---

# Eval Suite: Spec

Guards the model's judgement: runs utterances against a sample vault and the real model, and asserts what the model chose as well as what it wrote.

- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - the sample vault, where the boundary sits, and what a case asserts
- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [decisions/1-index.md](decisions/1-index.md) - D1 to D11, all resolved, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks run by hand, including recording Obsidian's tags once
- [design/1-index.md](design/1-index.md) - the design: one eval run, the date seam, the fakes, cases, runner, results, judge and CI
- [unit-tests/1-index.md](unit-tests/1-index.md) - the offline test plan, by area
- [5-tasks.md](5-tasks.md) - the build order, one commit per group, in three phases
