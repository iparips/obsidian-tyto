---
created: 2026-12-10
updated: 2026-12-10
---

# What Each Index Lists

An index lists exactly the names some file outside its package imports from below it today. Nothing is added because it looks public, so an index shows what the package is used for, not what it might offer.

## How The List Is Derived

[index-sweep.py](index-sweep.py) reads every import in src, testUtils aside, and keeps the ones that cross a package. For each imported name it follows re-exports to the file that defines it, then:

- A name defined in a models folder is dropped. It is imported by path (D1).
- A name defined under a package's views folder goes in that views folder's index (D1).
- Any other name goes in the index of the folder that defines it, and in each index above that one up to the package root (D6).

Because names are followed through re-exports, the script gives the same lists before the sweep and after it. A trial on a copy of the tree confirmed this: the list after the sweep matched the list before it line for line.

Two names reach an index through a test alone: DateMessage (Model Prompt), read by src/wiring/tests/engine-factory.test.ts, and ChatTurn (Model Providers), which is a model and so dropped. Tests fall under the sweep (In Scope), so DateMessage is listed.

## Regenerating It

```bash
python3 docs/spec/3-archived/2026-12-10b-package-index-files/design/index-sweep.py list
python3 docs/spec/3-archived/2026-12-10b-package-index-files/design/index-sweep.py write
```

list prints every index; write replaces each index file with what list prints. The script needs every import to resolve, so the two moves in [4-moves-and-sweep.md](4-moves-and-sweep.md) come first, each leaving a hand-written index behind it.

## The Shape Of An Index

```typescript
// src/engine/turn/index.ts (Engine, new)
export { NotesChosenByUserRepository } from './notes-chosen-by-user-repository'
export { TurnCancellationController } from './turn-cancellation-controller'
export { TurnRunnerFactory } from './turn-runner-factory'
export { TurnResult } from './ending'
```

- One export statement per source: the folder's own files first, sorted by path, then its subfolders' indexes.
- A package index names every name it re-exports, even those it takes from a subfolder's index. A reader opening src/engine/index.ts sees all of engine's entry points without opening the index below it.
- Interfaces and type aliases are re-exported with plain export, as the repo writes its imports. bun build and Vitest both handle an interface re-exported that way: a scratch barrel bundled and tested clean in each.
- No comment, no code. prettier wraps a long statement after the sweep.

## The Files The Change Adds

26 index files: one per package but shared, and one per subfolder that an outside file reaches.

| Package  | Package index lists                                                                                                                                                       | Subfolder indexes                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| agents   | AgentsMdChain, AgentsMdFile, AgentsMdRepository, InstructionReport                                                                                                        | -                                                                                 |
| commands | AllowList, ObsidianCommandCatalogue, ObsidianCommandRegistry, ObsidianCommandRunner, ObsidianCommandSearch, OpenedNoteWait                                                | -                                                                                 |
| engine   | 23 names: EditEngine, SessionRepository, TurnRunnerFactory, the three tool services and the rest                                                                          | note-binding, note-editing, tools, transcript-writing, turn, turn/ending, waiting |
| model    | 20 names: ModelRequest, PromptFactory, MistralProvider, ChatProvider, SessionHistory and the rest                                                                         | history, prompt, providers                                                        |
| recorder | Recorder, Utterance                                                                                                                                                       | -                                                                                 |
| search   | NoteGlob, NoteGrep, NoteReader, TagReader and their two reports, and six daily-note names                                                                                 | daily-notes                                                                       |
| session  | InstructionListeners, SessionFileStore, SessionListeners, SessionProgress, SessionRecorder, TurnAskersService, TurnNotices, TranscriptRepository, TranscriptSourceBuilder | transcript                                                                        |
| settings | DEFAULT_SETTINGS, LegacySettingsMigration, OpenMode, TytoSettings                                                                                                         | -                                                                                 |
| skills   | Skill, SkillRepository, SkillsFolder, SkillsReadRepository                                                                                                                | -                                                                                 |
| wiring   | PluginScope, SessionController, SessionLeaf, SettingsPanelBuilder                                                                                                         | -                                                                                 |

The two views indexes sit outside the package indexes:

- src/session/views/index.ts lists SessionPanelProps, and SessionView, VIEW_TYPE_SESSION, TYTO_ICON and registerTytoIcon from views/obsidian/index.ts.
- src/settings/views/index.ts lists AllowListEditorInputs, and TytoSettingsTab from views/obsidian/index.ts.

The script's list output is the full content of every file, and is what the builder writes. The table is for the reader of this design, and a difference between them is the table being stale.

## Folder Sizes

An index adds a file to its folder. Only one folder crosses the limit because of it: engine/tools goes from 10 files to 11. engine/turn, session/transcript and session/views are over it today and stay over (Out Of Scope).

Whether an index counts is D7 in [../3-decisions.md](../3-decisions.md), open and not blocking. The design takes its recommendation, exempt, and [5-docs.md](5-docs.md) has the wording. Answered counted, the Size sentence is dropped and engine/tools is left over the limit for a separate split.
