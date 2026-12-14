---
created: 2026-12-14
updated: 2026-12-14
---

# Folders

D9 splits transcript (12 files) and views (14). models holds 10, and the splits in [3-panel-state.md](3-panel-state.md) would push it to 14, so it splits too, by the same rule engine/tools follows in sub-spec 2. Counts are files only, index.ts and tests exempt.

## The Constraint That Places The Values

eslint.config.mjs lines 52 to 63 let code outside a package import only its index or a path through a models/ folder. wiring imports PanelItem, NoteName, RestoredText, StoredMessages, RestoredCounts and TranscriptTurn by path, so all six stay under a models/ folder. That decides which half of each split moves.

## Session's Layout

| Folder                         | Today          | New                                                                                                                                                                                                                                                           |
| ------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| session                        | 9 files        | 9: asker.ts (new) in, instruction-listeners.ts out (D3.2)                                                                                                                                                                                                     |
| models                         | 10             | 8: panel-state, panel-items (new), panel-action, entry-weight, local-timestamp, note-name, restored-text, session-snapshot                                                                                                                                    |
| panel-reducer (new)            | none           | panel-reducer, asked-entries, progress-entries from models; panel-controls, turn-endings, reported-entries (new) if D3.1                                                                                                                                      |
| transcript                     | 12 and models/ | 3: transcript, transcript-repository, transcript-source-builder                                                                                                                                                                                               |
| transcript/models              | 8              | 6: restored-counts, seconds, stream-medians, token-rate, transcript-source, transcript-turn                                                                                                                                                                   |
| transcript/models/record (new) | none           | 10: the five classes from transcript-record; step-position, step-ranges, recorded-request, recorded-response, transcript-record (new, D3.4)                                                                                                                   |
| transcript/document (new)      | none           | 5: transcript-metadata, transcript-appendix, text-diff, transcript-entry-lines, loaded-skills                                                                                                                                                                 |
| transcript/document/turn (new) | none           | 10: transcript-turn-section, turn-step-history-reader (new), transcript-turn-step, transcript-step-request (new), transcript-step-response (new), transcript-call-line, transcript-earlier-turns, repeated-calls, calls-of-step (new), fenced-list-item (new) |
| views                          | 14             | 7: SessionPanel, PanelHeader, InputRow, RecordingStrip, TytoOwl, CopyButton (new), markdown-render                                                                                                                                                            |
| views/history (new)            | none           | 8: HistoryList, HistoryTurn, HistoryEntry, EntryChoice, EntryProgress, EntrySuggestions, EntryText, PendingEntry                                                                                                                                              |
| views/hooks                    | 9              | 10: useTurnRunner (new) joins                                                                                                                                                                                                                                 |
| views/obsidian                 | 3              | unchanged                                                                                                                                                                                                                                                     |

Gain, Find. The reducer and the families it hands actions to sit in one folder named after it. The transcript splits along the line its tests already draw: transcript/tests/document holds the document's cases, and the root holds the record's. A reader after one turn step's Response block opens document/turn.

transcript.ts stays at the transcript root: it is the document's entry, and SessionPanel and the evals call it. text-diff moves beside its only reader, the appendix. stream-medians stays in models: the evals read it too, and sub-spec 5's C13 imports it from there.

## Tests Follow

| Today                                                                                      | New                                                                                |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| session/tests/panel-reducer.test.ts                                                        | panel-reducer/tests/, split five ways per [../6-unit-tests.md](../6-unit-tests.md) |
| transcript/tests/provider-call                                                             | transcript/models/record/tests/                                                    |
| transcript/tests/text-diff                                                                 | transcript/document/tests/                                                         |
| transcript/tests/repeated-calls, transcript-earlier-turns                                  | transcript/document/turn/tests/                                                    |
| transcript/tests/document/\*, transcript-repository                                        | stay: their subjects, Transcript and TranscriptRepository, stay at the root        |
| views/tests/EntryProgress, EntryText, HistoryEntry, HistoryList, HistoryTurn, PendingEntry | views/history/tests/                                                               |

## Import Lines Outside Session

Only these move, and only their import lines. src/testUtils/evals is sub-spec 5's, so a merge resolves any clash by hand.

| File                                                                            | Import today                        | New                                    |
| ------------------------------------------------------------------------------- | ----------------------------------- | -------------------------------------- |
| src/testUtils/evals/run/panel-recorder.ts line 6                                | models/panel-reducer                | panel-reducer/panel-reducer            |
| seven evals files naming ProviderCall, listed in [../7-tasks.md](../7-tasks.md) | transcript/models/transcript-record | transcript/models/record/provider-call |
| src/testUtils/transcript-documents.ts                                           | transcript/models/transcript-record | the four record/ files it names        |

wiring's imports all stay valid: every session path it names is unmoved.

## The Table For 7-the-panel.md

The build adds this under a new heading, Session's Folders, before References, and repoints the Two Lists table's "Held by" cell to PanelReducer [Session Panel Reducer].

| Folder                   | Holds                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| (root)                   | The channels a turn reports through, the askers and notices, and the session record's store |
| models                   | The panel's values, its actions, and the session record                                     |
| panel-reducer            | PanelReducer and the action families it hands each action to                                |
| transcript               | Transcript, TranscriptRepository and the builder where the two meet                         |
| transcript/models        | The source a document is built from, and the units its lines are written in                 |
| transcript/models/record | What TranscriptRepository records of each turn step, part and ending                        |
| transcript/document      | The document's sections other than a turn's                                                 |
| transcript/document/turn | One conversation turn's section and its turn steps                                          |
| views                    | SessionPanel, its header and its input row                                                  |
| views/history            | The history list: turns, entries and the pending line                                       |
| views/hooks              | The hooks the panel subscribes and records through                                          |
| views/obsidian           | What extends an Obsidian class rather than rendering Preact                                 |

Placement test, under the table: a value wiring reads goes in a models folder, since that is the only path lint lets it import; a component rendered inside the history list goes in views/history.
