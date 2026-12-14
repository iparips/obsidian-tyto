---
created: 2026-12-14
updated: 2026-12-14
---

# Layout And Edits Outside Engine

## Folder Counts

Counted per docs/developer/architecture/1-overview.md's Size section: files only, index.ts and tests exempt. Verified on 2026-12-14: engine/turn holds 12 and engine/tools 10.

| Folder                  | Today | New | What changes                                                                                                                                                           |
| ----------------------- | ----- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| engine (root)           | 8     | 10  | Adds tool-call-gate.ts, silent-turn-progress-publisher.ts                                                                                                              |
| turn                    | 12    | 10  | Six repositories out to turn/repositories; adds turn-opener, model-request-factory, model-caller, tool-dispatcher-factory                                              |
| turn/repositories (new) | 0     | 6   | current-turn-repository, lookups-answered-repository, notes-chosen-by-user-repository, notes-opened-counter, notes-read-repository, paths-returned-by-vault-repository |
| turn/ending             | 6     | 6   | turn-result.ts to turn-ending.ts (E2), search-answer-verdict.ts to reply-correction.ts                                                                                 |
| tools                   | 10    | 9   | Out: tool-schemas, the three harness-result files. In: answer-from-search-tool, skill-load-tool, ask-user-tool                                                         |
| tools/schemas (new)     | 0     | 9   | The seven group files, tool-schemas.ts, tool-catalogue.ts                                                                                                              |
| tools/outcomes (new)    | 0     | 3   | harness-tool-outcome.ts, harness-tool-outcomes.ts, harness-tool-outcome-kind.ts                                                                                        |
| note-binding            | 5     | 6   | Adds target-note-mover.ts                                                                                                                                              |

The turn/repositories split follows the doc's own description of turn, "the loop and the turn-scoped repositories": the loop stays at turn's root. NotesChosenByUserRepository is read by wiring, so turn/repositories gets an index.ts that turn/index.ts re-exports by name, per the overview's Entering A Package.

## Tests That Move

Tests follow their classes (E10): each folder's tests sit in its own tests/ folder. New tests go straight to their class's folder; commit 19 moves the 33 existing ones, a pure rename with import paths fixed. Folders marked new gain a tests/ folder.

| To                            | Files from engine/tests                                                                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| engine/tests (stay)           | The 27 edit-engine-*.test.ts after commit 18's splits, progress-line, session-repository, tool-call-outcome                                                            |
| turn/tests (new)              | conversation-turn-runner-answer-correction, -budget, -endings, -endings-refused, reply-stopwatch, turn-cancellation-controller                                         |
| turn/repositories/tests (new) | current-turn-repository, lookups-answered-repository, notes-chosen-by-user-repository, notes-opened-counter, notes-read-repository, paths-returned-by-vault-repository |
| turn/spending/tests (new)     | iteration-counter, repeated-refusal-counter                                                                                                                            |
| tools/tests                   | harness-tools-choose, -glob, -grep, -grep-span, -list-tags, -open, -read, -read-several, -resolve-date                                                                 |
| waiting/tests (new)           | answer-request, note-choice-service, pending-answer, user-question-service                                                                                             |
| note-binding/tests (new)      | note-opener, target-note-resolver, workspace-note-locator                                                                                                              |
| note-editing/tests (new)      | note-editor, target-note-writer and its split half                                                                                                                     |

Within tools/tests, tool-catalogue.test.ts moves to tools/schemas/tests/ in commit 4 and harness-results.test.ts to tools/outcomes/tests/harness-tool-outcomes.test.ts in commit 5.

## Indexes

| Index                                   | Adds                                     | Changes                                         |
| --------------------------------------- | ---------------------------------------- | ----------------------------------------------- |
| engine/index.ts                         | ModelCaller, SilentTurnProgressPublisher | None for TurnResult: sub-spec 6 renames it (E2) |
| engine/turn/index.ts                    | ModelCaller                              | NotesChosenByUserRepository from ./repositories |
| engine/turn/repositories/index.ts (new) | NotesChosenByUserRepository              |                                                 |

## Docs

docs/developer/architecture/4-the-turn.md, Engine's Folders table, gains three rows and changes two:

| Folder            | Holds                                                                         |
| ----------------- | ----------------------------------------------------------------------------- |
| turn              | The loop: opening a turn, its model call and its tool calls                   |
| turn/repositories | The turn-scoped repositories, and the counter of notes opened                 |
| tools             | The tool services and what each returns                                       |
| tools/schemas     | The tool schemas, one file per tool group, and the catalogue that offers them |
| tools/outcomes    | HarnessToolOutcome: what a harness tool asks the dispatcher to do next        |

In the same file, "Everything under turn dies with the turn. The one repository that outlives it, PathsReturnedByVaultRepository, is session-scoped and lives in TurnRunnerFactory." becomes:

> Every repository under turn/repositories dies with the turn. TurnRunnerFactory, TurnOpener and ModelCaller in turn are session-scoped: they build or serve each turn. PathsReturnedByVaultRepository, the one repository that outlives a turn, lives in TurnOpener.

Line 10, "The turn's return type is TurnResult", is sub-spec 6's to change with the rename (E2).

AGENTS.md line 59 (CLAUDE.md links to it): "Everything under engine/turn dies with the turn" becomes "Everything under engine/turn/repositories", since turn now holds session-scoped classes too, and "lives in TurnRunnerFactory" becomes "lives in TurnOpener".

docs/developer/architecture/5-asking-the-model.md:

| Where                  | Today                                                 | New                                                                                          |
| ---------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Line 7                 | "ModelService gathers what the ask needs"             | "ModelRequestFactory gathers what the ask needs, and ModelCaller makes the call"             |
| Diagram participants   | Model as ModelService gathers and calls               | Add Request as ModelRequestFactory [Engine Turn] and Caller as ModelCaller [Engine Turn]     |
| Diagram, gather        | Model->>CurrentTurn, Session, Abridger, Harness       | Model->>Request: build(budget); the same arrows from Request; Request-->>Model: ModelRequest |
| Diagram, call out      | Model->>Harness: getToolCallSchemas; Model->>Provider | Model->>Caller: call(messages, tools, signal, toolChoice); Caller->>Provider: complete(...)  |
| Line 86                | "ModelService returns the outcome untouched"          | Unchanged: it still does                                                                     |
| Line 93                | "ModelService holds the clock"                        | "ModelCaller holds the clock"                                                                |
| Line 134, skills table | ToolDispatcher.loadSkill                              | SkillLoadTool.load                                                                           |

getToolCallSchemas moves to Request, since ModelRequestFactory.getToolSchemas reads the harness. The mermaid skill owns the diagram's syntax.

## Edits Outside src/engine

| File                                                 | Owner      | Line today               | Edit                                                                                                                 |
| ---------------------------------------------------- | ---------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| src/wiring/engine-factory.ts                         | sub-spec 6 | 119-137                  | modelProvider becomes `new ModelCaller(modelProvider, progress, transcript)`; the `undefined` nowMsFn slot goes      |
| src/testUtils/builders.ts                            | this, D16  | 71-205                   | anEngine, the harness builder and aTurnState move to src/testUtils/engine/ (see ../unit-tests/4-test-helpers.md)     |
| src/session/session-progress.ts                      | sub-spec 3 | 23-41                    | E1: implements TurnProgressPublisher; publisher() goes                                                               |
| src/wiring/session-panel-props-builder.ts            | sub-spec 6 | 223                      | E1: passes the SessionProgress itself                                                                                |
| src/testUtils/evals/run/panel-recorder.ts            | sub-spec 5 | 41                       | E1: returns the SessionProgress itself                                                                               |
| src/wiring/tests/engine-factory.test.ts              | sub-spec 6 | 46                       | E1: `new SilentTurnProgressPublisher()`                                                                              |
| src/session/tests/session-progress.test.ts           | sub-spec 3 | 25-135                   | E1: calls the methods on the SessionProgress, no publisher(): `skillLoadedFn(...)` becomes `publishSkillLoaded(...)` |
| src/testUtils/evals/run/tests/panel-recorder.test.ts | sub-spec 5 | 23, 36, 50, 65, 101, 110 | E1: the same renames on what buildPublisher returns                                                                  |
| src/testUtils/evals/case/tool-names.ts               | sub-spec 5 | 1                        | Imports TOOL_SCHEMAS from tools/schemas/tool-schemas                                                                 |

Six are E1's, so E1 decides whether they land. Each is a call-site or import edit. EngineFactory.build's signature and EngineAskers do not change, so session-panel-props-builder.ts's engine call, turn-driver.ts and scripted-answerer.ts are untouched.
