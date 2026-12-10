---
created: 2026-12-10
updated: 2026-12-10
---

# Unit Tests: Results, Dispatch And Schema

## TextResult

### constructor

src/engine/tools/tests/harness-results.test.ts (new).

```text
built without further lines
  carries none, so every existing construction is unchanged
```

### publishingEach

src/engine/tools/tests/harness-results.test.ts (new).

```text
several progress lines
  makes the first the step summary and the rest the further lines
one progress line
  makes it the step summary, with no further lines
```

## ToolDispatcher

### publishFurtherProgressLines

src/engine/tests/edit-engine-read-several.test.ts (new), built as edit-engine-harness.test.ts builds its engine and steps list.

```text
a read_note of three notes
  lists three Read steps, in the order sent
a read_note of one note
  lists one Read step, as before
a grep
  lists one Grepped step, as before
```

## ToolCatalogue

### forCapabilities

src/engine/tools/tests/tool-catalogue.test.ts, existing file.

```text
search on
  offers read_note requiring paths, a list of strings
  no longer declares path on read_note
skills present
  read_note still requires applicable_skills beside paths
```

## HarnessToolsService

### execute

src/engine/tests/harness-tools-read.test.ts, existing file. Only the read_note route changes, and every case in that file reaches it.

```text
a read_note call
  answers from NoteReadToolService, as the existing read cases show
search off
  refuses read_note before reading, as before
```
