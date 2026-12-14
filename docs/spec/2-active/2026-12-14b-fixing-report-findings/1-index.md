---
created: 2026-12-14
updated: 2026-12-14
---

# Fixing The Report Findings

| Stage        | Reviewed   | Findings                                                     |
| ------------ | ---------- | ------------------------------------------------------------ |
| Requirements | 2026-12-14 | 25 in 3 rounds: 20 fixed, 2 rejected, 3 parked (D8, D9, D17) |
| Design       | no         |                                                              |
| Build        | no         |                                                              |

Refactoring every source and test file bun run report lists until its findings are gone, without changing behaviour, then gating every rule so the findings cannot return. It builds on 2026-12-13-code-health-report and 2026-12-14-health-report-page.

The files at this root are common to every sub-spec. Each sub-spec folder holds one block of work that a session designs and builds alone; D4 in 3-decisions.md says which run side by side.

- [0-prompt-requirements.md](0-prompt-requirements.md) - the prompt that started the requirements; spent
- [2-requirements.md](2-requirements.md) - why now, what a fix may and may not change, for source and test code, and the references
- [3-decisions.md](3-decisions.md) - scope, gating, the sub-specs, false positives and test-code limits: D1 to D17, all resolved
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks a person runs: a spoken edit, a parked question, the panel, the report, the evals, the gate
- [5-progress.md](5-progress.md) - which sub-specs are built, building or awaiting design review
- [9-reviews.md](9-reviews.md) - what each stage review found and what became of each finding
- [1-report-setup/1-index.md](1-report-setup/1-index.md) - sub-spec 1: report config, fallow config and the shared fakes; first, alone
- [2-engine/1-index.md](2-engine/1-index.md) - sub-spec 2: engine source and tests, and anEngine
- [3-session/1-index.md](3-session/1-index.md) - sub-spec 3: session source and tests
- [4-model-search-and-small-packages/1-index.md](4-model-search-and-small-packages/1-index.md) - sub-spec 4: model, search, settings and five small packages
- [5-eval-harness/1-index.md](5-eval-harness/1-index.md) - sub-spec 5: the eval harness under src/testUtils/evals
- [6-wiring-and-gate/1-index.md](6-wiring-and-gate/1-index.md) - sub-spec 6: wiring, main.ts and the gate; last, alone
