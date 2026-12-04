---
created: 2026-12-05
updated: 2026-12-05
---

# Design: How A Note On Disk Becomes What The Fakes Answer

## Goal

FakeVault (testUtils) derives each note's tags and frontmatter from its text the way Obsidian does, and the editor fakes load, save and reload the way Obsidian's views do. Unit tests pin each behaviour, and a fixture recorded once from Obsidian holds the fake to the real app on the whole sample vault (FR18, FR19).

## Behaviour Change

| Concern                       | Today                             | New                                                            |
| ----------------------------- | --------------------------------- | -------------------------------------------------------------- |
| A note's tags                 | Only what withTags stated         | Parsed from the text, unless withTags stated them              |
| Frontmatter in the cache      | `{ tags }` built from stated tags | The parsed YAML object, every key                              |
| getAllTags (mock)             | Reads frontmatter.tags as a list  | Reads tags and tag keys, as a list or a comma-separated string |
| Editor of a newly opened note | Empty text                        | The file's text, when a FakeVault backs the workspace          |
| Saving a view                 | Counted only                      | Counted, and writes the editor's text to the backing vault     |
| Vault write to an open note   | Editor untouched                  | Editor reloads, when it holds no unsaved edits                 |
| A vault write's mtime         | Unchanged                         | Moves to the vault's clock                                     |

Every existing test keeps today's answers: derivation only runs where no tags were stated, and the workspace links only when a vault backs it.

## Where The Parsing Lives

Obsidian splits the work in two, and the fakes follow the same split, so TagReader (Search) reads them exactly as it reads the app.

- The metadata cache holds the raw parse: inline tags with positions, and the frontmatter as a plain object. That is NoteMetadataParser (testUtils, new), in src/testUtils/metadata.
- getAllTags normalises: hashes frontmatter entries, reads both keys, splits a string. That stays in the obsidian mock, `src/testUtils/__mocks__/obsidian.ts`, beside a new parseFrontMatterTags the real module also exports.

FakeVault.cacheOf parses on every call, from the text the note holds now, so a write in the middle of a turn is what the next list_tags sees.

Frontmatter is parsed with the yaml package, added as a devDependency (D9). A hand-rolled subset would be the fidelity risk FR18 exists to catch.

## What The Parser Handles

Frontmatter: a block opened by `---` on the first line and closed by the next line that is exactly `---`. Its YAML becomes CachedMetadata.frontmatter. A block that fails to parse yields no frontmatter, as Obsidian shows a broken block as text.

Frontmatter tags, in parseFrontMatterTags:

- `tags` and `tag` keys, matched without case, both read when both are present
- a YAML list, flow or block style
- a string, split on commas and whitespace
- a leading `#` kept rather than doubled, and empty entries dropped

Inline tags, in InlineTagScanner (testUtils, new):

- `#` at the start of a line or after whitespace, followed by letters, digits, `_`, `-` and `/`
- at least one character that is not a digit, so `#2026` is not a tag
- nested tags returned whole, `#health/massage`, with no parent tag added
- case kept as written
- nothing inside a fenced code block or an inline code span
- nothing in the frontmatter block, which the frontmatter half owns
- a heading's `# ` is not a tag, since a space follows the hash
- a hash inside a word, a wikilink or a URL is not a tag, since no whitespace precedes it

## Tag Rules Left Out On Purpose

Each is absent from the sample vault, and a case that needs one adds the rule and its test first.

- Tags inside `%%comments%%`, HTML comments, math blocks and HTML blocks
- Indented code blocks
- Emoji and the wider Unicode punctuation Obsidian accepts in a tag
- Real positions in TagCache: TagReader never reads them, so they stay zero
- The cache's lag: Obsidian re-indexes after a write, the fake answers at once
- Every other CachedMetadata field: links, headings, sections, aliases

## Editors And Tabs

What the 0.5.5 stale-write defect turned on is an open note whose editor disagrees with its file. Four behaviours, pinned by tests in src/testUtils/tests:

1. Opening a note mounts an editor holding the file's text.
2. An edit through the editor does not reach the file until the view saves.
3. Saving the view writes the editor's text to the file.
4. A vault write to an open note with no unsaved edits reloads the editor.

Two are left out. A vault write to a note holding unsaved edits keeps the editor as it was: Obsidian merges in that case, and the fake does not attempt the merge. Autosave, two seconds after an edit, is replaced by TurnDriver saving every open editor once the turn ends, before the diff is taken.

The links point one way, as withLoadedNotes already does for FakeNoteLocator: FakeVault.backing(workspace) hands the workspace a read and a save, and registers the reload on its own writes.

## Proving The Fakes Match Obsidian

evals/obsidian-tags.json holds, for every note in evals/vault, the array getAllTags returned in Obsidian. It is recorded by hand with the console snippet in [4-acceptance-criteria.md](../../4-acceptance-criteria.md), and re-recorded whenever a note's tags change. A unit test parses the sample vault through FakeVault and requires the same arrays, so a parser rule that drifts from Obsidian fails offline. Until the fixture is first recorded the test is skipped with a message naming the acceptance check, so the build stays green; a fixture written by hand would only restate the parser.

The four editor behaviours are confirmed once by hand, with the check in the acceptance criteria, and each test names the Obsidian version it was confirmed on.

## Commands

FakeCommandRegistry (testUtils) gains withCommandEffect: a command whose execution runs a function. FakeApp builds each DeclaredCommand into one that creates its note when the case gives content and the note is absent, then announces the open through FakeWorkspace.finishesOpening (D2).

Every case also gets daily-notes, built the same way from the vault's .obsidian/daily-notes.json and the pinned date (D8). The path is the folder plus the format. The file holds a Moment format, as Obsidian writes it, and date-fns (already a dependency) renders it: DailyNotesSettings maps the Moment tokens the sample uses, `YYYY`, `MM`, `DD`, `ddd`, `WW` and `[literal]`, to their date-fns equivalents, and fails on any other token, so a changed format fails loudly rather than rendering a different path. An absent note is created from the template with `{{title}}` replaced by its name. Left out on purpose: every other template variable, which the sample template does not use, and the setting that opens the daily note on startup.

## New Interfaces

See [3-interfaces.md](3-interfaces.md), which holds every signature in build order, these first.

## References

- src/testUtils/fake-vault.ts:53 - cacheOf, which derives from the text
- src/testUtils/fake-vault.ts:44 - withTags, kept as the stated-tags override
- `src/testUtils/__mocks__/obsidian.ts`:174 - getAllTags
- src/testUtils/fake-markdown-leaves.ts:47 - editorOf, which loads the file's text
- src/testUtils/fake-markdown-leaf.ts:38 - the view's save
- src/testUtils/fake-command-registry.ts:39 - executeCommandById
- src/search/tag-reader.ts:39 - the only reader of the metadata cache
