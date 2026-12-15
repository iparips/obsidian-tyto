---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 6: Wiring, Main And The Gate

| Stage  | Reviewed   | Findings         |
| ------ | ---------- | ---------------- |
| Design | 2026-12-15 | 9: 9 fixed       |
| Build  | 2026-12-15 | 0, 8 build notes |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes src/wiring's own findings and src/main.ts, then makes every report rule fail the build. Runs last, alone, in the sub-spec-6-wiring-and-gate worktree, with sub-specs 1 to 5 merged.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt that started this design; spent
- [1-design/02-design.md](1-design/02-design.md) - the design: where the report stands, how a fix is judged, the gate in one paragraph
- [1-design/03-gate.md](1-design/03-gate.md) - one ESLint config, a rule family a commit, fallow and coverage in verify and CI
- [1-design/04-suppressions.md](1-design/04-suppressions.md) - every suppression, checked against the 2026-12-15 report, by the commit that lands it
- [1-design/05-wiring.md](1-design/05-wiring.md) - the three reshaped wiring files, today and new
- [1-design/interfaces/1-index.md](1-design/interfaces/1-index.md) - the signatures of every type the build adds or changes
- [1-design/06-main.md](1-design/06-main.md) - main.ts, and the Plugin mock its tests need
- [1-design/07-test-fixes.md](1-design/07-test-fixes.md) - the four wiring test files over their limits, and the new test files
- [1-design/08-tasks.md](1-design/08-tasks.md) - the build order: W1 to W7, G1 to G8, F1 and F2
- [1-design/09-docs.md](1-design/09-docs.md) - the replacement text for every doc passage the build makes stale
- [1-design/unit-tests/1-index.md](1-design/unit-tests/1-index.md) - the unit-test plan
- [1-design/decisions/1-index.md](1-design/decisions/1-index.md) - D6.1 to D6.8, all non-blocking, and the assumptions
- [1-design/10-review.md](1-design/10-review.md) - what the design review found and what became of each finding

## Build

- [2-build/1-prompt.md](2-build/1-prompt.md) - the prompt handing the build to a fresh session
- [2-build/2-review.md](2-build/2-review.md) - the build's self-review, and where the build departed from the design
- [2-build/test-coverage/1-index.md](2-build/test-coverage/1-index.md) - what the tests reach, class by class

## Owns

- src/wiring and src/main.ts: 4 source files and 4 test files with findings
- The TurnResult to TurnEnding rename, which sub-spec 2's E2 sent here
- aChoiceEntry's export in src/testUtils/panel-entries.ts, left by sub-spec 3's build
- The gate (D2, D8): every report rule promoted into eslint.config.mjs as an error for source and test code, and fallow's checks and a coverage gate in verify and CI
- D3.8's .tsx block, which sub-spec 3 designed and handed on
- Every ESLint suppression sub-specs 1 to 5 listed in their suppressions files, including the faked API names of D13. An eslint-disable comment for a report-only rule is an unused directive under the main lint until that rule is promoted, so those sub-specs list them rather than add them

## Waits On

- Nothing: sub-specs 1 to 5 merged into main before this design, checked on 2026-12-15
