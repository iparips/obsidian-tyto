---
created: 2026-09-11
updated: 2026-12-05
---

# Eval Suite: Spec

Guards the model's judgement: runs utterances against a sample vault and the real model, and asserts what the model chose as well as what it wrote.

- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - the sample vault, where the boundary sits, and what a case asserts
- [3-decisions.md](3-decisions.md) - D1 to D9 resolved, none open
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks run by hand, including recording Obsidian's tags once
- [5-design-eval-run.md](5-design-eval-run.md) - open first for the design: one eval run, where the code lives, how calls are recorded
- [5-design-date-seam.md](5-design-date-seam.md) - the one production change: a clock EngineFactory can be handed
- [5-design-fakes.md](5-design-fakes.md) - how a note on disk becomes tags, frontmatter and editors in the fakes
- [5-design-case-format.md](5-design-case-format.md) - the case file format: given, when, then, and what then can assert
- [5-design-cases-and-vault.md](5-design-cases-and-vault.md) - the sample vault outline and the seed cases
- [5-design-ci.md](5-design-ci.md) - the script, the config changes and the workflow
- [5-design-results.md](5-design-results.md) - what a failed run leaves: the issue line, assertions expected against actual, the session log
- [5-design-results-json.md](5-design-results-json.md) - results.json, headed by the commit and model the run used
- [5-design-interfaces-fakes.md](5-design-interfaces-fakes.md) - signatures for the fakes
- [5-design-interfaces-case.md](5-design-interfaces-case.md) - the case types, expectations in three sections
- [5-design-interfaces-runner.md](5-design-interfaces-runner.md) - signatures for the run
- [5-design-interfaces-checks.md](5-design-interfaces-checks.md) - signatures for the checks and the report
- [5-design-interfaces-results.md](5-design-interfaces-results.md) - signatures for the results folder, the run log and the panel recorder
- [unit-tests/1-index.md](unit-tests/1-index.md) - the offline test plan, by area
