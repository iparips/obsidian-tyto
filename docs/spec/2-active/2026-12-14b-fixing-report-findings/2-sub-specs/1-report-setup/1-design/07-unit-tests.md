---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Report Setup And Shared Test Helpers

Every change here is to a test helper or a config, so most tests move with their subject and assert what they did. The report config has no unit test: the report run in the last commit is its check. One test is new, for the one rewritten branch no test pins today.

## Tests That Move

| Today                                      | New                                                 |
| ------------------------------------------ | --------------------------------------------------- |
| src/testUtils/tests/fake-vault.test.ts     | src/testUtils/obsidian/tests/fake-vault.test.ts     |
| src/testUtils/tests/fake-workspace.test.ts | src/testUtils/obsidian/tests/fake-workspace.test.ts |

builders.test.ts and fake-command-registry.test.ts stay in src/testUtils/tests. Every other test changes only its import paths.

## FakeVault

### getFolderByPath

The folder walk is rewritten from a loop to ancestorsOf. skill-repository.test.ts and three edit-engine tests reach it through SkillRepository, but none asserts the tree itself. The new test sits in fake-vault.test.ts under its own describe.

```text
folders = set of ancestorsOf(each note path)
ancestorsOf(path) = each prefix of path's folder segments, joined by '/', less ''
path not in folders -> null
else -> folder at path, children = folders whose parent is path
```

```text
getFolderByPath
  a note two folders deep
    answers the top folder with the middle folder as its only child
    answers the middle folder with no children
  a path no note sits under
    answers null
```

### folderPaths and process

No test of their own. folderPaths is reached only through getFolderByPath, above. process changes only its parameter's name, modifyFn, and fake-vault.test.ts's process cases cover it.

## FakeWorkspace

### on, offref, finishesOpening, announcesOpenWithoutEditor

No new test: each changes only a parameter's name. The NoteOpener and OpenedNoteWait tests drive all four through file-open, and fake-workspace.test.ts moves unchanged.

## builders.ts

### noHarness and aSearchingHarness

No new test. Both now go through harnessOver, and the suites already cover each: 2 files build through noHarness and 7 through aSearchingHarness, plus every anEngine test, which calls noHarness by default. A wiring slip in harnessOver fails those.

## FakeMarkdownLeaf

### constructor, per D1.3

No new test. fake-workspace.test.ts covers both reports: a save counted on a linked and an unlinked workspace, and the loads recorded through defers in the engine's deferred-leaf tests. Taking a listener changes the route, not what is reported.

## FakeMarkdownLeaves

### leafOf, recordLoad, recordSave

No new test. leafOf now passes itself as the listener; recordLoad and recordSave become public with unchanged bodies. The deferred-leaf tests through FakeWorkspace.defers cover the load, and fake-workspace.test.ts the save.

## transcript-documents.ts

### aGlobLine, twoSteps, and documentOf

No new test. The 11 transcript document tests build through twoSteps and documentOf, and assert the rendered text, which a wrong field in aGlobLine changes.

## The Obsidian Mock

### Every moved class and function

No new test. The split moves code verbatim behind the same entry, and every test importing obsidian runs through it. 1-design/05-obsidian-mock.md says what checks it.
