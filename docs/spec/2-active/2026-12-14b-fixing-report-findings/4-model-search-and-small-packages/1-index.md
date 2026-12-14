---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 4: Model, Search And The Small Packages

| Stage  | Reviewed   | Findings                      |
| ------ | ---------- | ----------------------------- |
| Design | 2026-12-14 | 21 over two rounds: all fixed |
| Build  | no         |                               |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

Fixes model, search, settings, skills, shared, recorder, commands and agents: 33 source files and 13 test files with findings. Runs after sub-spec 1, beside 2, 3 and 5.

- [0-prompt-build.md](0-prompt-build.md) - the prompt handing this sub-spec's build to a fresh session on main
- [0-prompt-design.md](0-prompt-design.md) - the prompt that started this design; spent
- [3-decisions.md](3-decisions.md) - this sub-spec's design decisions, D4.1 to D4.8, and its assumptions
- [design/1-index.md](design/1-index.md) - the design: the gain each fix buys, then one file per area
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, a heading per changed method with its test file
- [7-tasks.md](7-tasks.md) - the build order, eighteen commits
- [9-reviews.md](9-reviews.md) - the design review's findings, and two notes for the parent spec

## Owns

- Those eight packages, source and tests
- Their construction sites in src/wiring, for the classes it reshapes: none, as it turns out
- Call-site and import edits in engine and the eval harness, listed in [design/6-handoffs.md](design/6-handoffs.md)

## Watch

- src/model/prompt: the system prompt stays byte for byte. The release-3 fixture never holds search-section's text, so a second fixture is recorded before the split.
- The security finding in mistral-provider.ts is suppressed with its reason (D3)
