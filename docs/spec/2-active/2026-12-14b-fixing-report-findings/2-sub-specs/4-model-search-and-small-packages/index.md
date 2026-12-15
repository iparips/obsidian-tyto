---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 4: Model, Search And The Small Packages

| Stage  | Reviewed   | Findings                      |
| ------ | ---------- | ----------------------------- |
| Design | 2026-12-14 | 21 over two rounds: all fixed |
| Build  | 2026-12-14 | 5: 5 fixed                    |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes model, search, settings, skills, shared, recorder, commands and agents: 33 source files and 13 test files with findings. Runs after sub-spec 1, beside 2, 3 and 5.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt that started this design; spent
- [1-design/02-design.md](1-design/02-design.md) - the design: the gain each fix buys, then one file per area
- [1-design/unit-tests/1-index.md](1-design/unit-tests/1-index.md) - the unit-test plan, a heading per changed method with its test file
- [1-design/11-tasks.md](1-design/11-tasks.md) - the build order, eighteen commits
- [1-design/12-decisions.md](1-design/12-decisions.md) - this sub-spec's design decisions, D4.1 to D4.8, and its assumptions
- [1-design/13-review.md](1-design/13-review.md) - the design review's findings, and two notes for the parent spec

## Build

- [2-build/1-prompt.md](2-build/1-prompt.md) - the prompt handing this sub-spec's build to a fresh session on main
- [2-build/test-coverage/1-index.md](2-build/test-coverage/1-index.md) - the build's test coverage, by area, from its self-review
- [2-build/2-review.md](2-build/2-review.md) - the build's self-review findings

## Owns

- Those eight packages, source and tests
- Their construction sites in src/wiring, for the classes it reshapes: none, as it turns out
- Call-site and import edits in engine and the eval harness, listed in [1-design/07-handoffs.md](1-design/07-handoffs.md)

## Watch

- src/model/prompt: the system prompt stays byte for byte. The release-3 fixture never holds search-section's text, so a second fixture is recorded before the split.
- The security finding in mistral-provider.ts is suppressed with its reason (D3)
