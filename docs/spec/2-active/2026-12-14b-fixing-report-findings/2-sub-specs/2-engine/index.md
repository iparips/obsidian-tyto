---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 2: Engine

| Stage  | Reviewed   | Findings                                        |
| ------ | ---------- | ----------------------------------------------- |
| Design | 2026-12-14 | 12: 11 fixed, 1 parked then settled (E1 to E10) |
| Build  | 2026-12-14 | No findings                                     |

Requirements and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes src/engine: 31 source files and 30 test files with findings. Runs after sub-spec 1, beside 3, 4 and 5.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt handing this sub-spec's design to a fresh session; spent
- [1-design/02-design.md](1-design/02-design.md) - the design: goal, how each fix is judged, and its files
- [1-design/unit-tests/1-index.md](1-design/unit-tests/1-index.md) - new tests, the shared test helpers, and the 30 test files
- [1-design/08-tasks.md](1-design/08-tasks.md) - the build order, one commit per row
- [1-design/09-decisions.md](1-design/09-decisions.md) - E1 to E10, settled: the publisher interface, the TurnResult rename left to sub-spec 6, the suppressions, the injected dispatcher parts and tests beside their classes
- [1-design/10-review.md](1-design/10-review.md) - the design review's findings, and what the parent spec needs

## Build

- [2-build/1-prompt.md](2-build/1-prompt.md) - the prompt handing the build to a fresh session in its own worktree
- [2-build/2-test-coverage.md](2-build/2-test-coverage.md) - the build's test coverage, from its self-review
- [2-build/3-review.md](2-build/3-review.md) - the build's self-review, and what the build adds for the parent spec

## Owns

- src/engine, source and tests
- anEngine in src/testUtils/builders.ts, reshaped with the constructors it mirrors (D16), and all 20 test files that build through it
- engine's construction sites in src/wiring/engine-factory.ts, for the classes it reshapes; wiring's own findings stay with sub-spec 6

## Watch

- engine/turn is past 10 files and is split into sub-folders, and engine/tools is at 10 so a split there adds a sub-folder; 4-the-turn.md's Engine's Folders table is updated (D9)
- engine has the most test code per line of source, 2.7 to 1, and src/engine/tests the longest test files: edit-engine-harness.test.ts at 947 lines
- Eight edits land in files sub-specs 3, 5 and 6 own, listed in [1-design/06-layout.md](1-design/06-layout.md)
- The ESLint suppressions land in sub-spec 6, per [1-design/07-suppressions.md](1-design/07-suppressions.md)
