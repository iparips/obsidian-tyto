---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 2: Engine

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session

Fixes src/engine: 31 source files and 30 test files with findings. Runs after sub-spec 1, beside 3, 4 and 5.

## Owns

- src/engine, source and tests
- anEngine in src/testUtils/builders.ts, reshaped with the constructors it mirrors (D16), and all 20 test files that build through it
- engine's construction sites in src/wiring/engine-factory.ts, for the classes it reshapes; wiring's own findings stay with sub-spec 6

## Watch

- engine/turn is past 10 files and is split into sub-folders, and engine/tools is at 10 so a split there adds a sub-folder; 4-the-turn.md's Engine's Folders table is updated (D9)
- engine has the most test code per line of source, 2.7 to 1, and src/engine/tests the longest test files: edit-engine-harness.test.ts at 947 lines
