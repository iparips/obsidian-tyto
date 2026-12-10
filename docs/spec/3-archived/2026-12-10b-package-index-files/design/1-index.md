---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Design

Every package but shared gains an index.ts of re-exports, every cross-package import outside testUtils goes through one, and a second lint rule fails an import that reaches past one. Nothing a user sees changes.

- [2-indexes.md](2-indexes.md) - what each index lists, how the list is derived, and the files the change adds
- [3-lint-rule.md](3-lint-rule.md) - the rule, its two patterns, and how it tells a file inside a package from one outside
- [4-moves-and-sweep.md](4-moves-and-sweep.md) - D5's two moves, the sweep's order and tooling, and formatting
- [5-docs.md](5-docs.md) - the overview's new section and CLAUDE.md's wording
- [index-sweep.py](index-sweep.py) - derives the indexes from the imports and rewrites the imports to use them
- [../7-tasks.md](../7-tasks.md) - the build order, four commits

## Behaviour Change

| Concern                    | Today                                                     | New                                                          |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| What a user sees           | -                                                         | Unchanged                                                    |
| Index files                | Two, both holding code: recorder, model/prompt            | 26, holding re-exports only                                  |
| A cross-package import     | Any file path, such as ../engine/turn/turn-runner-factory | The package's index, a models file by path, or a views index |
| What stops a deep import   | Nothing                                                   | no-restricted-imports fails lint                             |
| Recorder and PromptFactory | In index.ts                                               | recorder.ts and utterance.ts, prompt-factory.ts              |
| Release bundle             | 311649 bytes                                              | 311651 bytes, measured on a trial of this design             |

## Behaviour Sequence

What loads when main.ts starts, which is the only runtime path the change touches.

```mermaid
sequenceDiagram
    participant Obsidian as PluginLoader [Obsidian]
    participant Main as main.ts [Main]
    participant Index as wiring/index.ts [Wiring, new]
    participant Controller as session-controller.ts [Wiring]
    participant Engine as engine/index.ts [Engine, new]
    participant EditEngine as edit-engine.ts [Engine]

    Obsidian->>Main: require main.js
    alt Today
        Main->>Controller: import SessionController by path
        Controller->>EditEngine: import EditEngine by path
        EditEngine-->>Controller: EditEngine
        Controller-->>Main: SessionController
    else New
        Main->>Index: import SessionController from ./wiring
        Note over Index: bun keeps only the re-exports some importer reads
        Index->>Controller: re-export SessionController
        Controller->>Engine: import EditEngine from ../engine
        Engine->>EditEngine: re-export EditEngine
        EditEngine-->>Controller: EditEngine
        Controller-->>Index: SessionController
        Index-->>Main: SessionController
    end
```

Arrows: uses-relationship (client to supplier).

An index imports only its own folder's files and its subfolders' indexes, and no file imports its own package's index. With both package cycles closed, no index can reach back into the package that is loading it, so no class is read before it is defined.

## Unit Tests

None added. The change moves import lines and adds files of re-exports, so no method gains a branch to test.

The check is the existing suite: bun run test passes unchanged in count, and src/model/prompt/tests/fixtures/release-3-prompt.txt still matches byte for byte. A trial of this design on a copy of the tree passed 2515 tests with 1 skipped, as the tree does today. The lint rule's own behaviour is checked by hand in [../4-acceptance-criteria.md](../4-acceptance-criteria.md).

## Out Of Scope

- Removing the re-export of ChatMessage, ChatTurn and ToolCall from src/model/providers/types.ts. Model's own files still read them there. Cross-package importers move to the models path, which the lint rule then holds them to.
- Moving QuestionRequest (Session Views) out of views, per the requirements.
- Splitting the folders already over 10 files: engine/turn, session/transcript and session/views.
- A script in scripts/ to keep the indexes current. index-sweep.py serves the build; after it, a developer adds a name by hand, and tsc names an index that lists a name its folder does not export.

## References

- [../2-requirements.md](../2-requirements.md) and [../3-decisions.md](../3-decisions.md)
- [../../2026-12-10-closing-the-package-cycles/design/5-moves.md](../../../2-active/2026-12-10-closing-the-package-cycles/design/5-moves.md) - where the prerequisite left NoteDetails, TurnEndingKind, SessionRepository, StepCharge and PartName
- src/recorder/index.ts:3-8 (Utterance) and :13-84 (Recorder)
- src/model/prompt/index.ts:10-12, the re-export and its comment
- src/model/providers/types.ts:29, the models re-export
- eslint.config.mjs:7, where obsidianmd's recommended config is spread
- src/main.ts:2-11, the imports main.ts sweeps
