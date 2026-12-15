---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 5: Eval Harness

| Stage          | Reviewed   | Findings                |
| -------------- | ---------- | ----------------------- |
| Design         | 2026-12-14 | 9: 9 fixed              |
| Design, redone | 2026-12-15 | 10: 9 fixed, 1 rejected |
| Build          | 2026-12-15 | 0                       |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes src/testUtils/evals, the eval harness and its own tests, measured since 2026-12-15-report-scope-and-severity as source: 21 source files and 12 test files with findings. Sub-specs 1 to 4 have merged, so it builds from main beside nothing.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt that started this sub-spec's design; spent
- [1-design/02-prompt-redesign.md](1-design/02-prompt-redesign.md) - the prompt that redesigned it for a harness measured as source; spent
- [1-design/03-design.md](1-design/03-design.md) - the design: how a fix is judged, the coverage gaps, what other sub-specs changed here
- [1-design/04-source-fixes.md](1-design/04-source-fixes.md) - each reshaped harness file, today and new, and RunSession's interface
- [1-design/05-folders.md](1-design/05-folders.md) - case/ and results/ split per D9, and the eval doc's replacement text
- [1-design/06-test-fixes.md](1-design/06-test-fixes.md) - the test builders, the two test splits, and call sites that follow
- [1-design/07-findings-ledger.md](1-design/07-findings-ledger.md) - all 33 files from the 2026-12-15 report, and where each finding goes
- [1-design/08-suppressions.md](1-design/08-suppressions.md) - ESLint suppressions for sub-spec 6, and the coverage ignores this build adds
- [1-design/09-tasks.md](1-design/09-tasks.md) - the build order, C1 to C14
- [1-design/10-review.md](1-design/10-review.md) - both design reviews, and notes on the parent spec and sub-spec 6
- [1-design/unit-tests/1-index.md](1-design/unit-tests/1-index.md) - the unit-test plan: coverage tests, new classes, changed methods
- [1-design/decisions/1-index.md](1-design/decisions/1-index.md) - D5-1 to D5-9, each a finding to reshape, test or suppress, all non-blocking

## Build

- [2-build/1-prompt.md](2-build/1-prompt.md) - the prompt handing the build to a fresh session
- [2-build/2-review.md](2-build/2-review.md) - where the build left the design, and its self-review
- [2-build/test-coverage/1-index.md](2-build/test-coverage/1-index.md) - what the tests reach, class by class

## Owns

- src/testUtils/evals, less its entry-file declarations, which sub-spec 1 made (D15)
- The split of two harness folders past 10 files, case/ and results/, per D9
- The coverage ignores D5-8 and D5-9 settle, which land in this build

## Hands On

- To sub-spec 6: the ESLint suppressions D5-1 to D5-7's answers call for, which cannot land before the rules are promoted

## Watch

- The evals run only in CI. The parent's evals check is this sub-spec's end-to-end test
