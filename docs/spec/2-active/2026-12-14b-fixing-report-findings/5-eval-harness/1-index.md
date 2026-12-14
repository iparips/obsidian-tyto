---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 5: Eval Harness

| Stage  | Reviewed   | Findings                                   |
| ------ | ---------- | ------------------------------------------ |
| Design | 2026-12-14 | 9: 9 fixed; D5-1 to D5-7 open for the user |
| Build  | no         |                                            |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt that started this sub-spec's design; spent
- [3-decisions.md](3-decisions.md) - D5-1 to D5-7, each a finding to reshape or suppress, all non-blocking
- [design/1-index.md](design/1-index.md) - the design: how a fix is judged, what other sub-specs change here, and its five files
- [6-unit-tests.md](6-unit-tests.md) - the unit-test plan, method by method
- [7-tasks.md](7-tasks.md) - the build order, after sub-specs 1 and 3 merge
- [9-reviews.md](9-reviews.md) - the design review, and notes on the parent spec
- [0-prompt-build.md](0-prompt-build.md) - the prompt handing the build to a fresh session

Fixes src/testUtils/evals, the eval harness and its own tests: 37 test files with findings. Runs after sub-spec 1, beside 2, 3 and 4; it shares run/ with them at import paths and construction sites, and provider/ with sub-spec 4.

## Owns

- src/testUtils/evals, less its entry-file declarations, which sub-spec 1 makes (D15)
- The split of two harness folders past 10 files, case/ and results/, per D9

## Waits On

- Sub-spec 1, before the build starts: its 240-line limit and type-aware fallow clear findings this design does not touch
- Sub-spec 3, merged first: its step 1 changes eight harness files' import lines, and C13 calls its StreamMedians.describeFigures

## Hands On

- To sub-spec 6: the ESLint suppressions D5-1 to D5-7's answers call for, which cannot land before the rules are promoted

## Watch

- The evals run only in CI. The parent's evals check is this sub-spec's end-to-end test
