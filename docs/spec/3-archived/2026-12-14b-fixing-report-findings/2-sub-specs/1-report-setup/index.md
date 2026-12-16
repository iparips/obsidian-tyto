---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 1: Report Setup And Shared Test Helpers

| Stage  | Reviewed   | Findings                                     |
| ------ | ---------- | -------------------------------------------- |
| Design | 2026-12-14 | 8: 8 fixed, the type-aware run left to build |
| Build  | 2026-12-14 | 3: 2 fixed, 1 rejected                       |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Sets the report up for the rest of the work, and fixes the shared fakes and builders every other sub-spec's tests import. Runs first, alone.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt handing this sub-spec's design to a fresh session; spent
- [1-design/02-design.md](1-design/02-design.md) - the design: the fallow config, the ESLint report changes and the test helpers
- [1-design/07-unit-tests.md](1-design/07-unit-tests.md) - the tests that move, and the one that is new
- [1-design/08-tasks.md](1-design/08-tasks.md) - the build order
- [1-design/09-decisions.md](1-design/09-decisions.md) - the design's decisions, D1.1 to D1.4, the build's D1.5 and D1.6, and the checked assumptions
- [1-design/10-review.md](1-design/10-review.md) - what the design review found, and notes for the parent spec

## Build

- [2-build/1-prompt.md](2-build/1-prompt.md) - the prompt handing the build to a fresh session
- [2-build/2-test-coverage.md](2-build/2-test-coverage.md) - what the tests reach in each changed helper, from the build's self-review
- [2-build/3-review.md](2-build/3-review.md) - the build's report totals and its self-review

## Owns

- eslint.report.config.mjs: the `current` filter (D7) and the test block's 240-line file limit (D11)
- A fallow config file, the repo's first: type-aware mode (D5) and the evals' entry files by glob (D15)
- src/testUtils, less evals and less anEngine: 9 test files, mostly fake members production calls through an Obsidian type (D14), plus builders.ts's clone and unused type

## Hands On

- anEngine to sub-spec 2 (D16)
- A report every other sub-spec ranks against: run bun run report once this lands
