---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 2: Engine

| Stage  | Reviewed   | Findings                                        |
| ------ | ---------- | ----------------------------------------------- |
| Design | 2026-12-14 | 12: 11 fixed, 1 parked then settled (E1 to E10) |
| Build  | no         |                                                 |

Requirements and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-build.md](0-prompt-build.md) - the prompt handing the build to a fresh session in its own worktree
- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session; spent
- [3-decisions.md](3-decisions.md) - E1 to E10, settled: the publisher interface, the TurnResult rename left to sub-spec 6, the suppressions, the injected dispatcher parts and tests beside their classes
- [design/1-index.md](design/1-index.md) - the design: goal, how each fix is judged, and its files
- [unit-tests/1-index.md](unit-tests/1-index.md) - new tests, the shared test helpers, and the 30 test files
- [7-tasks.md](7-tasks.md) - the build order, one commit per row
- [9-reviews.md](9-reviews.md) - the design review's findings, and what the parent spec needs

Fixes src/engine: 31 source files and 30 test files with findings. Runs after sub-spec 1, beside 3, 4 and 5.

## Owns

- src/engine, source and tests
- anEngine in src/testUtils/builders.ts, reshaped with the constructors it mirrors (D16), and all 20 test files that build through it
- engine's construction sites in src/wiring/engine-factory.ts, for the classes it reshapes; wiring's own findings stay with sub-spec 6

## Watch

- engine/turn is past 10 files and is split into sub-folders, and engine/tools is at 10 so a split there adds a sub-folder; 4-the-turn.md's Engine's Folders table is updated (D9)
- engine has the most test code per line of source, 2.7 to 1, and src/engine/tests the longest test files: edit-engine-harness.test.ts at 947 lines
- Eight edits land in files sub-specs 3, 5 and 6 own, listed in [design/5-layout.md](design/5-layout.md)
- The ESLint suppressions land in sub-spec 6, per [design/9-suppressions.md](design/9-suppressions.md)
