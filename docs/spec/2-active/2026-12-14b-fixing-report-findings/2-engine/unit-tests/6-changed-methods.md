---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Changed Methods

Every production method the design changes, and the test file that covers it. A method whose behaviour does not change gains no test: the existing ones keep passing through the reshaped constructor, and a new one would cover a branch twice. Test files are under src/engine/tests unless named otherwise.

## Behaviour Unchanged, Covered Where It Is

| Method                                                         | Change                                                         | Covered by                                                                                              |
| -------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| TurnRunnerFactory constructor, build, buildTurn                | 14 parameters; opens through TurnOpener                        | Every edit-engine-*.test.ts, through anEngine                                                           |
| TurnRunnerFactory.dispatcherFor → executorFor, modelServiceFor | Builds the executor, and ModelService over ModelRequestFactory | The same                                                                                                |
| ModelService constructor, ask                                  | Delegates to ModelRequestFactory and ModelCaller               | edit-engine-model-call-reports, edit-engine-call-timing, edit-engine-cancellation                       |
| CurrentTurnRepository constructor                              | Takes an OpenableResolution; builds its counter                | current-turn-repository.test.ts, setup only                                                             |
| ConversationTurnRunner.run, runUntilEnded                      | The while becomes recursion                                    | conversation-turn-runner-budget and -endings: each ending and the exhausted budget already has one test |
| ToolCallExecutor.executeToolCalls, runOrRefuse                 | Per-call guards move to runOrRefuse                            | edit-engine-harness's refusal tests and edit-engine-missing-argument                                    |
| ToolDispatcher.execute                                         | Routes to its four new parts                                   | The edit-engine-harness family; the parts' own branches in 3-new-dispatcher-classes.md                  |
| NoteEditTool.applyOperation, refusalOf                         | The refusal texts move to refusalOf                            | edit-engine.test.ts's edit tests and edit-engine-whole-note-write                                       |
| SearchToolsService.glob, grep, recordFoundPaths                | One place records found paths and skips the skills folder      | harness-tools-glob and harness-tools-grep, which hold the skills-folder case for each                   |
| SessionProgress's ten methods (E1)                             | Methods where publisher() returned callbacks                   | src/session/tests/session-progress.test.ts, call sites renamed                                          |
| PanelRecorder.buildPublisher (E1)                              | Returns the SessionProgress itself                             | src/testUtils/evals/run/tests/panel-recorder.test.ts, call sites renamed                                |
| anEngine, aHarness                                             | Test helpers                                                   | Their callers; [4-test-helpers.md](4-test-helpers.md)                                                   |

## One Test Added: The Tool Order

TOOL_SCHEMAS is assembled from the group files in commit 4. Nothing tests the order today: tool-catalogue.test.ts checks membership, and the release-3 fixture holds the system prompt, not the schemas. The model sees the tools in this order, so commit 4 adds the test before moving anything, and it must pass before and after.

Added to tools/schemas/tests/tool-catalogue.test.ts:

```text
TOOL_SCHEMAS
  lists the tools in the release order
```

The expected value is the literal list, as tool-schemas.ts orders it today: replace_text, insert_text, insert_at, write_note, load_skill, run_command, glob_notes, grep_notes, read_note, answer_from_search, open_note, choose_note, resolve_date, list_tags, ask_user. The builder confirms each against its constant before writing it.
