---
created: 2026-12-15
updated: 2026-12-15
---

# Test Fixes

Four wiring test files carry findings, and one test helper an unused export. No test is dropped or duplicated, and no assertion changes its claim: tests move with the code they test, and call sites follow the signatures in [interfaces/1-index.md](interfaces/1-index.md).

## session-panel-props-builder.test.ts

285 counted lines against the test limit of 240, and the marked-turns test at 21 lines.

| Concern                     | Today                                                                                                                                                      | New                                                                                                             | Meets |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----- |
| Calls                       | every build call spans four or five lines: snapshot, leaf, startNewSession, onObsidianBackgrounded                                                         | `builder.buildFromSessionSnapshot(aSnapshot(), host)`, one line, with one `host: PanelHost` constant            | find  |
| Restored-entry tests        | six tests read entries off the props: fresh holds none, restored entries with their line, no line for an empty record, the stamp, and both unstamped cases | move to session-starting-point.test.ts, reading SessionStartingPoint.fresh() and restoredFrom(snapshot).entries | find  |
| builderWith                 | builds an app, a PluginScope, an EngineFactory and passes settings and activeNote                                                                          | builds the app and the scope, and passes the scope                                                              | -     |
| New tests                   | none                                                                                                                                                       | transcribe, startNewSession and onObsidianBackgrounded, per unit-tests/2-wiring.md                              | reach |
| Marked-turns test, 21 lines | five lines of call inside                                                                                                                                  | one line of call, so 17                                                                                         | -     |

The six moved tests keep their names and assertions. One entries test stays: keeping the restored entries when it binds somewhere other than the stored note. Its claim is that the builder's binding rule leaves the entries alone, which only the builder can show. The builder file lands near 200 lines.

## session-controller.test.ts

aBoundSession runs to 31 lines.

| Concern       | Today                                                                                            | New                                                                                                                 | Meets  |
| ------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------ |
| Construction  | two copies of a six-argument SessionController construction, in controllerOver and aBoundSession | controllerOver(workspace, adapter, events = NO_EVENTS) builds both, with `{ dir: PLUGIN_FOLDER, version: '1.0.0' }` | change |
| aBoundSession | builds the stored record, the app and the controller inline                                      | aStoredSession(targetPath) builds the record's adapter; aBoundSession calls it and controllerOver                   | find   |
| New test      | none                                                                                             | starting a new session from restored props, per unit-tests/2-wiring.md                                              | reach  |

## engine-factory.test.ts

runTurn runs to 25 lines, and its `factoryOf` parameter lacks the Fn suffix.

| Concern    | Today                                                                         | New                                                                                                                   | Meets |
| ---------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----- |
| Name       | factoryOf                                                                     | buildFactoryFn                                                                                                        | find  |
| runTurn    | builds the fake app, the scripted provider and the engine, then runs the turn | aPinnedApp(withDailyNotes) builds the fake app; runTurn builds the engine and runs the turn                           | find  |
| build call | build({ complete }, file, publisher)                                          | build({ complete }, publisher, {}, { sessions: new SessionRepository(file), transcript: new TranscriptRepository() }) | -     |

## settings-panel-builder.test.ts

builderOver's `readSettings` parameter becomes readSettingsFn.

## src/testUtils/panel-entries.ts

aChoiceEntry loses its export. Line 56, in the same file, is its only caller.

## New Test Files

| File                                                                | Tests                                                                |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| src/wiring/tests/harness-tools-factory.test.ts                      | the skills folder left out of the paths a search found               |
| src/wiring/tests/session-channels.test.ts                           | each engine prop reaching its channel, the askers, the notices' leaf |
| src/wiring/tests/session-starting-point.test.ts                     | the six moved tests                                                  |
| src/tests/main.test.ts                                              | TytoPlugin, per 06-main.md                                           |
| scripts/code-health-report/report-page/tests/coverage-gate.test.mjs | CoverageGate.listGaps                                                |

src/tests is a new folder, the tests folder beside main.ts. Vitest's include and TEST_FILES already match it.
