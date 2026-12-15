---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 5: Eval Harness

| Stage  | Reviewed   | Findings                                   |
| ------ | ---------- | ------------------------------------------ |
| Design | 2026-12-14 | 9: 9 fixed; D5-1 to D5-7 open for the user |
| Build  | no         |                                            |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes src/testUtils/evals, the eval harness and its own tests: 37 test files with findings. Runs after sub-spec 1, beside 2, 3 and 4; it shares run/ with them at import paths and construction sites, and provider/ with sub-spec 4.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt that started this sub-spec's design; spent
- [1-design/02-prompt-redesign.md](1-design/02-prompt-redesign.md) - the prompt redesigning it for a harness measured as source, once 2026-12-15-report-scope-and-severity is built
- [1-design/03-design.md](1-design/03-design.md) - the design: how a fix is judged, what other sub-specs change here, and its five files
- [1-design/09-unit-tests.md](1-design/09-unit-tests.md) - the unit-test plan, method by method
- [1-design/10-tasks.md](1-design/10-tasks.md) - the build order, after sub-specs 1 and 3 merge
- [1-design/11-decisions.md](1-design/11-decisions.md) - D5-1 to D5-7, each a finding to reshape or suppress, all non-blocking
- [1-design/12-review.md](1-design/12-review.md) - the design review, and notes on the parent spec

## Build

- [2-build/prompt.md](2-build/prompt.md) - the prompt handing the build to a fresh session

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
