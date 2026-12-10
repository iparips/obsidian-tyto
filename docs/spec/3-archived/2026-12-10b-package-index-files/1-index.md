---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Spec

| Stage        | Reviewed   | Findings                              |
| ------------ | ---------- | ------------------------------------- |
| Requirements | 2026-12-10 | 6: all fixed                          |
| Design       | 2026-12-10 | 6: 4 fixed, 1 parked (D7), 1 rejected |
| Build        | 2026-12-10 | No findings; two in-app checks open   |

Gives each main package an index.ts of re-exports, so its public classes show at the top of the file tree.

- [0-prompt-build.md](0-prompt-build.md) - hands the build stage to a fresh session
- [0-prompt-design.md](0-prompt-design.md) - spent: handed the design stage to a fresh session
- [2-requirements.md](2-requirements.md) - why the tree does not explain itself today, which folders get an index, and the prerequisite
- [3-decisions.md](3-decisions.md) - D1 to D3, D5 and D6 from the user; D8 to D10 closed in design; D7, whether an index counts against the folder limit, open and not blocking
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the plugin loads, the settings tab opens, the lint rule bites and the bundle holds its size
- [design/1-index.md](design/1-index.md) - the design: what each index lists, the lint rule, the moves and the sweep, and the docs
- [5-test-coverage.md](5-test-coverage.md) - coverage of the moved classes, unchanged by the build
- [7-tasks.md](7-tasks.md) - four commits, each green
- [9-reviews.md](9-reviews.md) - what each stage review found, and what became of each finding
