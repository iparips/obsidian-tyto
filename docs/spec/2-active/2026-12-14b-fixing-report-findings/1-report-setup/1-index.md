---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 1: Report Setup And Shared Test Helpers

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session

Sets the report up for the rest of the work, and fixes the shared fakes and builders every other sub-spec's tests import. Runs first, alone.

## Owns

- eslint.report.config.mjs: the `current` filter (D7) and the test block's 240-line file limit (D11)
- A fallow config file, the repo's first: type-aware mode (D5) and the evals' entry files by glob (D15)
- src/testUtils, less evals and less anEngine: 9 test files, mostly fake members production calls through an Obsidian type (D14), plus builders.ts's clone and unused type

## Hands On

- anEngine to sub-spec 2 (D16)
- A report every other sub-spec ranks against: run bun run report once this lands
