---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 6: Wiring, Main And The Gate

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes src/wiring's own findings and src/main.ts, then makes every report rule fail the build. Runs last, alone.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt that starts this design, in the sub-spec-6-wiring-and-gate worktree

## Owns

- src/wiring and src/main.ts: 4 source files and 4 test files with findings
- The gate (D2, D8): every report rule promoted into eslint.config.mjs as an error for source and test code, and fallow's checks into verify and CI
- The per-line naming suppressions for faked API names, which land with the rule's promotion (D13)
- Every ESLint suppression sub-specs 1 to 5 list in the suppressions file in their design folder, such as 2-sub-specs/2-engine/1-design/07-suppressions.md and 2-sub-specs/5-eval-harness/1-design/08-suppressions.md. An eslint-disable comment for a report-only rule is an unused directive under the main lint until that rule is promoted, so those sub-specs list them rather than add them; fallow-ignore comments land in each sub-spec's own build

## Waits On

- Sub-specs 2 to 5: wiring's builders settle only once the classes they construct have, and the gate needs every finding gone
