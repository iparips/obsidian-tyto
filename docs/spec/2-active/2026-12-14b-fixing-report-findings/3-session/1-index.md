---
created: 2026-12-14
updated: 2026-12-14
---

# Sub-spec 3: Session

| Stage  | Reviewed | Findings |
| ------ | -------- | -------- |
| Design | no       |          |
| Build  | no       |          |

Requirements, decisions and acceptance criteria are the parent's: [../1-index.md](../1-index.md).

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing this sub-spec's design to a fresh session

Fixes src/session: 37 source files and 22 test files with findings. Runs after sub-spec 1, beside 2, 4 and 5.

## Owns

- src/session, source and tests
- The duplicate export TurnSpendReport, in models/panel-state.ts and session-listeners.ts, which fallow reports but reports/priorities.md does not
- session's construction sites in src/wiring/session-panel-props-builder.ts, for the classes it reshapes; wiring's own findings stay with sub-spec 6

## Hands On

- TranscriptMetadata's streamMedians, exposed through session's index so sub-spec 5 can delete its clone in src/testUtils/evals/page/summary-markdown.ts

## Watch

- session/transcript and session/views are already past 10 files and are split into sub-folders, and 7-the-panel.md gains a table of session's folders, like 4-the-turn.md's for engine (D9)
- The security finding in TytoOwl.tsx is suppressed with its reason (D3)
- The panel checks in the parent's acceptance criteria exercise most of this sub-spec
