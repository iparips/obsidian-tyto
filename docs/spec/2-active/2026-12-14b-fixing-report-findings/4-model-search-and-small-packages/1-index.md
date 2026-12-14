---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 4: Model, Search And The Small Packages

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session

Fixes model, search, settings, skills, shared, recorder, commands and agents: 33 source files and 13 test files with findings. Runs after sub-spec 1, beside 2, 3 and 5.

## Owns

- Those eight packages, source and tests
- Their construction sites in src/wiring, for the classes it reshapes

## Watch

- src/model/prompt: the system prompt stays byte for byte, so the release-3 fixture passes without re-recording; search-section.ts is split like any other file (D6)
- The security finding in mistral-provider.ts is suppressed with its reason (D3)
