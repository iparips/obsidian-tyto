---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 6: Wiring, Main And The Gate

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

Fixes src/wiring's own findings and src/main.ts, then makes every report rule fail the build. Runs last, alone.

## Owns

- src/wiring and src/main.ts: 4 source files and 4 test files with findings
- The gate (D2, D8): every report rule promoted into eslint.config.mjs as an error for source and test code, and fallow's checks into verify and CI
- The per-line naming suppressions for faked API names, which land with the rule's promotion (D13)

## Waits On

- Sub-specs 2 to 5: wiring's builders settle only once the classes they construct have, and the gate needs every finding gone
