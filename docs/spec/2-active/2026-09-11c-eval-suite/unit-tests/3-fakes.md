---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Fakes

Each editor test names, in a one-line comment, the Obsidian version it was confirmed on by hand.

## FakeVault

### cacheOf, through asMetadataCache

```text
null when the note is absent or unindexed
stated tags when withTags set them, as today
otherwise NoteMetadataParser.parse(current content)
```

```text
a note with stated tags answers them, ignoring its text
a note with no stated tags answers what its text holds
a note written through process answers its new text's tags
an unindexed note answers null, as today
```

### process

```text
apply fn to the content, store it, set mtime to nowFn()
if a backing workspace holds the path: workspace.reloadIfClean(path, content)
```

```text
the note's mtime moves to the vault's clock
a vault with no backing workspace writes as today
```

### backing

```text
workspace.linkFiles(read from this vault, save into this vault)
```

```text
opening a note mounts an editor holding the file's text
an edit through the editor leaves the file unchanged
saving the view writes the editor's text to the file
saving the view moves the file's mtime
a vault write to an open note with no unsaved edits reloads the editor
a vault write to an open note holding unsaved edits leaves the editor as it was
```

## FakeWorkspace

### linkFiles and reloadIfClean

```text
editorOf(path) builds FakeEditor(readFn(path)) and records it as the saved text
a leaf's save calls saveFn(path, editor text) and records it as the saved text
reloadIfClean replaces the editor's text only when it equals the saved text
```

```text
unlinked
  a new editor holds empty text, as today
  a save is counted and writes nothing, as today
linked
  a save is still counted
  reloading a path with no open leaf does nothing
```

## FakeCommandRegistry

### withCommandEffect

```text
listCommands includes it; executeCommandById records the id, runs effectFn and answers true
```

```text
running the command runs its effect once
the command lists like any other
running another command does not run the effect
```

## DailyNotesSettings

```text
the sample vault's file: 2026-11-19 is 1 - Journal/Weekly/Week-47/11-19-Thu.md
a Monday after a year boundary takes the ISO week, 2027-01-04 in Week-01
an empty file takes Obsidian's defaults: 2026-11-19.md at the root, no template
a file that is not JSON fails
a format with a Moment token outside the mapped set fails, naming the token
{{title}} becomes the note's name; any other variable is left as written
```
