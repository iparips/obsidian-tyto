---
created: 2026-12-14
updated: 2026-12-14
---

# Build Order: Sub-spec 2, Engine

One commit per row, each leaving `bun run test`, `bun run lint` and `tsc` green on its own. Moves come before reshapes, so a reshape's diff shows only the reshape. Rows marked with a decision wait on its answer in [1-design/09-decisions.md](09-decisions.md); a rejected one drops out or takes the option the user chose.

| #   | Commit                                              | Touches                                                                                                                                                                                                                                                            | Waits on            |
| --- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------- |
| 1   | Move engine's builders into testUtils/engine        | src/testUtils/engine/engine-builders.ts and harness-builder.ts; builders.ts; anEngine's 20 callers' imports                                                                                                                                                        | sub-spec 1          |
| 2   | Build harnesses through aHarness                    | The 17 engine test files that build a HarnessToolsService                                                                                                                                                                                                          |                     |
| 3   | Split engine/turn: repositories into a folder       | turn/repositories/ and its index; turn/index.ts; imports                                                                                                                                                                                                           |                     |
| 4   | Split tool-schemas.ts by tool group                 | The tool-order test first; tools/schemas/; tool-catalogue.test.ts moved; evals/case/tool-names.ts import                                                                                                                                                           |                     |
| 5   | Move the harness outcome types to tools/outcomes    | The three files and harness-results.test.ts, moved without renaming                                                                                                                                                                                                |                     |
| 6   | Update Engine's Folders in 4-the-turn.md            | docs/developer/architecture/4-the-turn.md                                                                                                                                                                                                                          |                     |
| 7   | Make TurnProgressPublisher an interface             | turn-progress-publisher.ts, silent-turn-progress-publisher.ts, aProgressPublisher, 16 positional and 9 silent() engine test sites, session-progress.ts and its test, panel-recorder.ts and its test, session-panel-props-builder.ts:223, engine-factory.test.ts:46 | E1                  |
| 8   | Rename the harness outcomes                         | HarnessToolOutcome and its states and kind, everywhere                                                                                                                                                                                                             |                     |
| 9   | Rename SearchAnswerVerdict and ApplyResult          | ReplyCorrection, WriteOutcome                                                                                                                                                                                                                                      |                     |
| 10  | Suffix Fn where a value is a function               | resolveFn in turn-cancellation-controller.ts and four test files; buildNoteChoiceFn, buildUserQuestionFn, buildChoiceFn                                                                                                                                            |                     |
| 11  | Drop dead code and unread exports                   | TurnRunnerFactory's default askers, ResolutionFailed.instructions, TurnContinues, MAX_PATHS_PER_READ, MAX_BATCHED_NOTE_LENGTH, NoteOperation                                                                                                                       | E7                  |
| 12  | Pull the model call out of ModelService             | ModelCaller, ModelRequestFactory, ModelService, TurnRunnerFactory, engine-factory.ts:119-137, anEngine; new tests                                                                                                                                                  |                     |
| 13  | Open a turn through TurnOpener                      | TurnOpener, CurrentTurnRepository's constructor, OpenableResolution, TurnRunnerFactory.build, modelServiceFor, executorFor; new tests                                                                                                                              |                     |
| 14  | Pull four concepts out of ToolDispatcher            | ToolCallGate, AnswerFromSearchTool, SkillLoadTool, TargetNoteMover, AskUserTool, ToolDispatcherFactory; new tests                                                                                                                                                  | E9                  |
| 15  | Name the per-call guards and the edit refusals      | ToolCallExecutor.runOrRefuse, NoteEditTool.refusalOf, SearchToolsService.recordFoundPaths                                                                                                                                                                          |                     |
| 16  | Test the queue's rejection and the silent publisher | utterance-queue.test.ts, silent-turn-progress-publisher.test.ts                                                                                                                                                                                                    |                     |
| 17  | Suppress union members fallow cannot trace          | fallow-ignore comments on whatever type-aware mode leaves, each after a grep shows the union call                                                                                                                                                                  |                     |
| 18  | Split the long engine test files                    | The five splits and their fixtures; E8's answeringByToolChoice                                                                                                                                                                                                     | E8                  |
| 19  | Move engine's tests beside their classes            | The 33 files in 1-design/06-layout.md's Tests That Move, and their imports                                                                                                                                                                                         | E10                 |
| 20  | Find a note's editor through MarkdownViews          | note-binding/note-opener.ts                                                                                                                                                                                                                                        | sub-spec 4's commit |

## Why This Order

- 1 and 2 first: every later constructor change then edits one builder rather than 17 test files.
- 3 to 6 are moves: a reviewer reads them as renames of paths, with no logic in the diff.
- 7 before 12 to 14: the new classes take the interface rather than the class, so none is written twice.
- 18 late: the splits move tests that 7, 12 and 13 have already shortened, so fewer files cross 240 and the halves are cut once.
- 19 after the splits: each split half then moves once, and every earlier diff edits a test where a reviewer expects it.
- 20 last: it waits on sub-spec 4's MarkdownViews.findShowing.

## Checks Before Handing Back

- `bun run test` and `bun run lint` green after every commit.
- The tool-order test commit 4 adds passes before the move and after 4, 8 and 12, and so does the release-3 prompt fixture.
- A repo-wide grep for each old name returns nothing after 8, 9 and 10.
- Each split test family has the same count of tests before and after 18, and the suite the same count before and after 19.
- `bun run report`, run once at the end in this build's own worktree, lists no engine file except for the findings in [1-design/07-suppressions.md](07-suppressions.md).

## As Built

- 17 found nothing to suppress: type-aware fallow traces every union member, so no fallow-ignore comment landed. Its slot holds a commit dropping SearchToolsService's skillsPathFn and nowFn defaults, which commit 2 left unrun once every harness came through aHarness.
- 20 did not land: sub-spec 4's MarkdownViews.findShowing is not on main yet.
