---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 1: Report Setup And Shared Test Helpers

| Stage  | Reviewed   | Findings                                     |
| ------ | ---------- | -------------------------------------------- |
| Design | 2026-12-14 | 8: 8 fixed, the type-aware run left to build |
| Build  | 2026-12-14 | 3: 2 fixed, 1 rejected                       |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session; spent
- [0-prompt-build.md](0-prompt-build.md) - the prompt handing the build to a fresh session
- [3-decisions.md](3-decisions.md) - the design's decisions, D1.1 to D1.4, the build's D1.5 and D1.6, and the checked assumptions
- [design/1-index.md](design/1-index.md) - the design: the fallow config, the ESLint report changes and the test helpers
- [6-unit-tests.md](6-unit-tests.md) - the tests that move, and the one that is new
- [7-tasks.md](7-tasks.md) - the build order
- [8-test-coverage.md](8-test-coverage.md) - what the tests reach in each changed helper, from the build's self-review
- [9-reviews-design.md](9-reviews-design.md) - what the design review found, and notes for the parent spec
- [9-reviews-build.md](9-reviews-build.md) - the build's report totals and its self-review

Sets the report up for the rest of the work, and fixes the shared fakes and builders every other sub-spec's tests import. Runs first, alone.

## Owns

- eslint.report.config.mjs: the `current` filter (D7) and the test block's 240-line file limit (D11)
- A fallow config file, the repo's first: type-aware mode (D5) and the evals' entry files by glob (D15)
- src/testUtils, less evals and less anEngine: 9 test files, mostly fake members production calls through an Obsidian type (D14), plus builders.ts's clone and unused type

## Hands On

- anEngine to sub-spec 2 (D16)
- A report every other sub-spec ranks against: run bun run report once this lands
