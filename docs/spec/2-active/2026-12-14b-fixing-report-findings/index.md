---
created: 2026-12-14
updated: 2026-12-15
---

# Fixing The Report Findings

| Stage        | Reviewed     | Findings                                                     |
| ------------ | ------------ | ------------------------------------------------------------ |
| Requirements | 2026-12-14   | 25 in 3 rounds: 20 fixed, 2 rejected, 3 parked (D8, D9, D17) |
| Design       | per sub-spec | see Sub-specs below                                          |
| Build        | per sub-spec | see Sub-specs below                                          |

Refactoring every source and test file bun run report lists until its findings are gone, without changing behaviour, then gating every rule so the findings cannot return. It builds on 2026-12-13-code-health-report and 2026-12-14-health-report-page.

The requirements stage is common to every sub-spec. Each sub-spec folder holds one block of work that a session designs and builds alone; D4 in 1-requirements/4-decisions.md says which run side by side.

## Requirements

- [1-requirements/1-prompt.md](1-requirements/1-prompt.md) - the prompt that started the requirements; spent
- [1-requirements/2-requirements.md](1-requirements/2-requirements.md) - why now, what a fix may and may not change, for source and test code, and the references
- [1-requirements/3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks a person runs: a spoken edit, a parked question, the panel, the report, the evals, the gate
- [1-requirements/4-decisions.md](1-requirements/4-decisions.md) - scope, gating, the sub-specs, false positives and test-code limits: D1 to D17, all resolved
- [1-requirements/5-review.md](1-requirements/5-review.md) - what each requirements review round found and what became of each finding

## Sub-specs

Progress as of 2026-12-14.

| Sub-spec                                                                                    | Scope                                                           | State                          |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------ |
| [1-report-setup](2-sub-specs/1-report-setup/index.md)                                       | report config, fallow config and the shared fakes; first, alone | Built                          |
| [2-engine](2-sub-specs/2-engine/index.md)                                                   | engine source and tests, and anEngine                           | Build in progress              |
| [3-session](2-sub-specs/3-session/index.md)                                                 | session source and tests                                        | Build in progress              |
| [4-model-search-and-small-packages](2-sub-specs/4-model-search-and-small-packages/index.md) | model, search, settings and five small packages                 | Design needs the user's review |
| [5-eval-harness](2-sub-specs/5-eval-harness/index.md)                                       | the eval harness under src/testUtils/evals                      | Design needs the user's review |
| [6-wiring-and-gate](2-sub-specs/6-wiring-and-gate/index.md)                                 | wiring, main.ts and the gate; last, alone                       | Design needs the user's review |
