---
created: 2026-12-14
updated: 2026-12-14
---

# Test Helpers

The nine src/testUtils files reports/priorities.md lists, less anEngine. Once the 240 limit lands, no max-lines finding is left among them.

## The Obsidian Stand-ins Get A Folder

src/testUtils holds 11 files today, past the 10-file limit, so D9's rule splits it. The seven files that stand in for an Obsidian object move to src/testUtils/obsidian (new), and their two tests to src/testUtils/obsidian/tests.

| Today, src/testUtils                                                                                                    | New                                 |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| fake-adapter, fake-editor, fake-markdown-leaf, fake-markdown-leaves, fake-session-workspace, fake-vault, fake-workspace | src/testUtils/obsidian/, same names |
| tests/fake-vault.test.ts, tests/fake-workspace.test.ts                                                                  | obsidian/tests/, same names         |
| builders, fake-command-registry, fake-note-locator, transcript-documents                                                | stay at the root, 4 files           |

Genuine: a reader looking for what Obsidian's Vault or Workspace does in a test finds every stand-in in one folder, apart from our own interfaces' fakes. The move rewrites about 100 import lines across the suite and src/testUtils/evals/run/fake-app.ts, and nothing else. metadata/ stays put: it parses note text, and fake-vault reaches it by path.

## builders.ts

| Today                                                  | New                                                                                                               |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| export interface EnginePartsOptions, line 71           | interface EnginePartsOptions, unexported                                                                          |
| noHarness, lines 167 to 184, builds its own harness    | noHarness(): harnessOver(new FakeVault(), false)                                                                  |
| aSearchingHarness, lines 188 to 205, the same 18 lines | aSearchingHarness(vault): harnessOver(vault, true)                                                                |
| two catalogues and two registries per harness          | harnessOver (private): one registry and one catalogue, passed to the runner and the service as EngineFactory does |

Genuine: a change to how a test harness is wired, such as sub-spec 2 reshaping HarnessToolsService, now touches one place. One empty FakeVault serves noHarness's reader and search tools where it built five; every one is read-only there, so no test can tell. The second parameter is named searchEnabled, after the HarnessToolsService parameter it feeds.

```typescript
// src/testUtils/builders.ts, private (new)
const harnessOver = (vault: FakeVault, searchEnabled: boolean): HarnessToolsService
```

## obsidian/fake-vault.ts

| Today                                                 | New                                                                                      |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| folderPaths, lines 193 to 200: a for loop up parentOf | folderPaths: the note paths flatMapped through ancestorsOf, in a Set                     |
| (none)                                                | private static ancestorsOf(path): string[], every non-empty prefix of the path's folders |
| process(file, fn), line 209                           | process(file, modifyFn)                                                                  |
| three members fallow reports unused                   | one fallow-ignore-file unused-class-member comment naming Vault, D14                     |

Genuine: ancestorsOf names what the loop computed, so a reader sees "every folder above a note" without tracing the loop. The empty-prefix filter keeps a leading-slash path answering what parentOf's loop answered. modifyFn says the argument is a function, where fn said nothing more than a function.

## obsidian/fake-workspace.ts

| Today                                                           | New                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------- |
| on(name, callback), line 30                                     | on(name, callbackFn)                                 |
| listener in offref, finishesOpening, announcesOpenWithoutEditor | listenerFn in each                                   |
| three members fallow reports unused                             | one fallow-ignore-file comment naming Workspace, D14 |

The field openListeners keeps its plural name, a list of callbacks.

## obsidian/fake-markdown-leaf.ts

| Today                                                          | New                                                         |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| constructor(path, editor, deferred, onLoadFn, onSaveFn = noop) | constructor(path, editor, deferred, listener: LeafListener) |
| FakeMarkdownLeaves passes two arrow functions, lines 94 to 100 | it passes itself; recordLoad and recordSave become public   |
| isDeferred, loadIfDeferred reported unused                     | one fallow-ignore-file comment naming WorkspaceLeaf, D14    |

Settled by D1.3 in [../3-decisions.md](../3-decisions.md).

```typescript
// src/testUtils/obsidian/fake-markdown-leaf.ts (new)
// What a leaf tells the tabs holding it.
export interface LeafListener {
  recordLoad(path: string): void
  recordSave(path: string): void
}
```

## The Other Fakes

fake-adapter.ts, fake-editor.ts and fake-session-workspace.ts change only by one fallow-ignore-file comment each, naming DataAdapter, Editor and Workspace. Type-aware mode confirms four of D14's 21 members used, and the new getFolderByPath test calls a fifth. grep on 2026-12-14 found a production caller for each of the 16 left, so none is deleted.

## transcript-documents.ts

| Today                                                       | New                                                          |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| twoSteps, lines 61 to 96: two 7-line progress line literals | aGlobLine(detail) (new), a line labelled Globbed, used twice |
| documentOf, lines 34 to 58: options typed inline            | documentOf(transcriptCase: TranscriptCase), per D1.4         |

Genuine: aGlobLine puts the progress line's shape in one place, so a field added to it changes one literal, not two. twoSteps stays over 20 lines afterwards, kept whole per D1.2. TranscriptCase, per D1.4, names what the file's own comment calls what a case states.

```typescript
// src/testUtils/transcript-documents.ts (new); ProgressLine from src/session/models/panel-state.ts
const aGlobLine = (detail: string): ProgressLine

// What a case can state about its transcript, every field optional.
export interface TranscriptCase {
  entries?: PanelEntry[]
  items?: PanelItem[]
  history?: ChatMessage[]
  steps?: RecordedTurnStep[]
  endings?: RecordedEnding[]
  parts?: TranscriptPart[]
  settings?: Partial<TytoSettings>
  notePath?: string | null
}
export const documentOf = (transcriptCase: TranscriptCase): string
```

## The Obsidian Mock

Split per D1.1: [4-obsidian-mock.md](4-obsidian-mock.md).
