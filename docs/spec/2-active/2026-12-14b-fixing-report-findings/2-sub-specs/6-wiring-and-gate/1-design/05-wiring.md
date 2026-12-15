---
created: 2026-12-15
updated: 2026-12-15
---

# Wiring

Three wiring files carry findings: session-panel-props-builder.ts, engine-factory.ts and session-controller.ts. The fixes add three files, taking wiring from 7 files to 10, the package limit. Signatures are in [interfaces/1-index.md](interfaces/1-index.md).

Each row names the part of the requirements' test it meets: find, change or reach.

## session-panel-props-builder.ts

Score 497, the hottest file in the report: 193 counted lines, a 6-parameter constructor, a 32-line build with 6 parameters, eight `listener` names, and 63 percent of lines covered.

| Concern                    | Today                                                                                                                                                              | New                                                                                                                                             | Meets  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| What a session starts from | entries, a SessionRepository and a TranscriptRepository passed to build as three parameters, with entriesIn, countsIn and writtenAt as statics taking the snapshot | SessionStartingPoint (new): fresh() and restoredFrom(snapshot), holding the entries and the SessionRepositories; the three statics move into it | find   |
| What the plugin side lends | leaf, startNewSessionFn and onObsidianBackgroundedFn passed together to all three methods                                                                          | PanelHost (new), one value; buildInitialSessionProps(host), buildFromSessionSnapshot(stored, host)                                              | change |
| The session's channels     | the SessionChannels interface, channelsFor, enginePanelProps and the askers object in engineFor                                                                    | SessionChannels (new class) in session-channels.ts, owning all four, with LeafPresence and EnginePanelProps beside it                           | find   |
| Constructor                | settings, engineFactory, followEngineFn, activeNote, store, pluginVersion                                                                                          | scope, followEngineFn, store, pluginVersion = 'unknown'; EngineFactory and ActiveNote come off the scope                                        | change |
| build                      | 6 parameters, 32 lines                                                                                                                                             | build(host, start), under 20 lines: the record props come from buildRecordProps(settings, start)                                                | find   |
| Listener names             | `listener` in eight arrows                                                                                                                                         | they move into SessionChannels as listenerFn                                                                                                    | find   |
| Coverage                   | the props' callbacks never run in a test                                                                                                                           | SessionChannels tests run each channel; three builder tests run transcribe, startNewSession and onObsidianBackgrounded                          | reach  |

Today the controller builds a new SessionPanelPropsBuilder for each panel, passing `this.scope.settings`, `new EngineFactory(this.scope)` and `this.scope.activeNote()`. Taking the scope moves those three reads into the builder, so a new setting a panel needs reaches it without a constructor change.

build reads `this.scope.settings` once, at its first line, and passes that object to everything it builds. Today the settings are fixed when the controller builds the builder, just before build, and transcriptOf builds its TranscriptSourceBuilder later, when the user copies a transcript. Reading the scope again at that point would put the settings of the copy, not of the session, in the transcript's header: an observable change.

The engine is built where it is today, with the same order of construction: path, bind, provider, channels, engine, follow, recorder.

## engine-factory.ts

Score 189: build at 6 parameters and 29 lines, buildTurnFactory at 7 and 41, buildHarnessTools at 27, 162 counted lines, and one untested arrow, the skills path read.

| Concern                       | Today                                                                                                                                      | New                                                                                                                                                                   | Meets  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| The file a build takes        | build(modelProvider, file, ...) where file only defaults sessions; both production callers pass sessions, so it is unread outside one test | dropped                                                                                                                                                               | find   |
| The two repositories          | transcript and sessions, passed side by side by every caller; a comment says they travel together                                          | SessionRepositories (new interface, in engine-factory.ts beside EngineAskers)                                                                                         | change |
| build                         | modelProvider, file, progress, askers = {}, transcript = new, sessions = new                                                               | build(modelProvider, progress, askers, repositories), all required, 3 lines                                                                                           | change |
| Tools needing only the plugin | buildNoteLocator, buildTargetNoteWriter and buildHarnessTools, which read scope and nowFn and nothing of a session                         | HarnessToolsFactory (new) in harness-tools-factory.ts, built once in EngineFactory's constructor; buildHarnessTools splits off buildSearchTools                       | find   |
| buildTurnFactory              | 7 parameters, 41 lines; builds targetNote in build and passes it down                                                                      | buildTurnFactory(modelProvider, progress, askers, repositories), building targetNote, the harness tools, the writer and the skills itself; still past 20 lines (D6.4) | change |
| Coverage                      | `() => this.scope.settings.skillsPath` never runs                                                                                          | a HarnessToolsFactory test whose grep finds a note under the skills folder                                                                                            | reach  |

TargetNoteResolver is built inside buildTurnFactory rather than in build. Its constructor body is empty, as are those of TurnOpener, ToolDispatcherFactory, ModelCaller, TurnEndingService and NoteOpener, checked on 2026-12-15, so the order of construction is not observable.

buildTargetNoteWriter is still called twice, once for the harness tools and once for the turn, as today. TargetNoteWriter holds nothing between calls.

EngineAskers stays an interface with optional members, and buildTurnFactory keeps its fallbacks to NoteChoiceService.unasked and UserQuestionService.unanswered.

## session-controller.ts

Score 57: a 6-parameter constructor, and startNewSession with the two arrows reaching it untested.

| Concern                    | Today                                                                                                                                              | New                                                                                 | Meets  |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------ |
| The plugin's registrations | onObsidianFileOpenedFn and onObsidianBackgroundedFn, two parameters 7-the-panel.md already names as the two registrations only the plugin can make | ObsidianEventRegistrations (new interface, in session-controller.ts), one parameter | find   |
| Leaf and store             | SessionLeaf(app) and SessionFileStore(adapter, manifest.dir), built by main.ts over the same app the scope holds                                   | built by the controller from scope.app and the manifest                             | change |
| Plugin version             | its own parameter                                                                                                                                  | read off the manifest the store's folder already comes from                         | change |
| Constructor                | scope, leaf, sessionFileStore, onObsidianFileOpenedFn, onObsidianBackgroundedFn, pluginVersion                                                     | scope, events, manifest                                                             | change |
| Panel host                 | leaf, `() => this.startNewSession(view)` and onObsidianBackgroundedFn repeated at two call sites                                                   | hostFor(view): PanelHost, one place                                                 | change |
| Coverage                   | startNewSession never runs                                                                                                                         | a test that starts a new session from restored props                                | reach  |

The manifest is typed `Pick<PluginManifest, 'dir' | 'version'>`, so tests pass two fields. main.ts still builds the controller on first use, since its comment records that the store reads manifest.dir, which a field initialiser runs too early to see.

With main.ts no longer constructing SessionLeaf, nothing outside wiring imports it. Its export leaves src/wiring/index.ts in the same commit, or fallow's dead-code check reports it.

## What Stays

- active-note.ts, plugin-scope.ts, session-leaf.ts and settings-panel-builder.ts carry no finding and do not change.
- The two rules 7-the-panel.md's Open section lists stay in SessionController, unchanged.

## Docs

7-the-panel.md's What Builds A Panel changes with W6, in the same commit as the controller. The replacement text is in [09-docs.md](09-docs.md).
