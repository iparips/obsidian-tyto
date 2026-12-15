---
created: 2026-12-14
updated: 2026-12-15
---

# Sub-spec 3: Session

| Stage  | Reviewed   | Findings                                                                                           |
| ------ | ---------- | -------------------------------------------------------------------------------------------------- |
| Design | yes        | 12: 12 fixed, D3.1 to D3.7 parked for the user, see [1-design/12-review.md](1-design/12-review.md) |
| Build  | 2026-12-14 | 6: 6 fixed, see [2-build/3-review.md](2-build/3-review.md)                                         |

Requirements, decisions and acceptance criteria are the parent's: [../../index.md](../../index.md).

Fixes src/session: 37 source files and 22 test files with findings. Runs after sub-spec 1, beside 2, 4 and 5.

## Design

- [1-design/01-prompt.md](1-design/01-prompt.md) - the prompt that handed this sub-spec's design to a fresh session, now spent
- [1-design/02-design.md](1-design/02-design.md) - the design: folders, panel state, transcript, views, test helpers and suppressions
- [1-design/09-unit-tests.md](1-design/09-unit-tests.md) - the tests the build adds, and which only move
- [1-design/10-tasks.md](1-design/10-tasks.md) - the build order, and the commits held for the decisions
- [1-design/11-decisions.md](1-design/11-decisions.md) - the design's decisions, D3.1 to D3.7, and its assumptions
- [1-design/12-review.md](1-design/12-review.md) - the design review's findings, and notes for the parent spec

## Build

- [2-build/1-prompt.md](2-build/1-prompt.md) - the prompt handing the build to a fresh session
- [2-build/2-test-coverage.md](2-build/2-test-coverage.md) - the build's test coverage, by changed class
- [2-build/3-review.md](2-build/3-review.md) - the build's self-review findings

## Owns

- src/session, source and tests
- The duplicate export TurnSpendReport, in models/panel-state.ts and session-listeners.ts, which fallow reports but reports/priorities.md does not
- session's construction sites in src/wiring/session-panel-props-builder.ts, for the classes it reshapes; wiring's own findings stay with sub-spec 6
- Import lines only, in nine files under src/testUtils that name moved session paths: eight in evals, sub-spec 5's, and transcript-documents.ts, sub-spec 1's
- New test helpers in src/testUtils: session-panel-harness.tsx, panel-entries.ts, fake-analyser.ts and fake-audio-context.ts; and builders added to transcript-documents.ts, sub-spec 1's built file

## Hands On

- StreamMedians.describeFigures, at transcript/models/stream-medians.ts, so sub-spec 5 can delete its clone in src/testUtils/evals/page/summary-markdown.ts. Not TranscriptMetadata's streamMedians through the index, as first written: that takes a TranscriptSource the harness has none of

## Watch

- session/transcript and session/views are already past 10 files and are split into sub-folders, and 7-the-panel.md gains a table of session's folders, like 4-the-turn.md's for engine (D9)
- The security finding in TytoOwl.tsx is suppressed with its reason (D3)
- The panel checks in the parent's acceptance criteria exercise most of this sub-spec
- ESLint suppressions are handed to sub-spec 6 as 1-design/08-suppressions.md, not written here
