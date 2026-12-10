---
created: 2026-12-10
updated: 2026-12-10
---

# Test Coverage: read_note And The Prompt

## NoteReadToolService (Engine Tools, new)

### readNotes

```text
readNotes(call, turn)
  [y] paths not a list of strings -> refuse, naming the list shape
  [y] dedupe, first kept
  [y] empty -> refuse
  [y] over 30 -> refuse naming the cap; 30 reads all
  [y] one path -> readOne: whole note, any length; missing refused
  several:
    [y] each read through readContents, the turn's own note from its editor
    [y] failed -> NoteReadFailed
    [y] over 20,000 -> NoteSkippedForLength; exactly 20,000 is read
    [y] no NoteRead -> refuse with the unread block, recording nothing
    [y] otherwise record: read -> both repositories; skipped -> pathsReturnedByVault only
    [y] TextResult.publishingEach with one Read line per note read
```

- src/engine/tests/harness-tools-read-several.test.ts: one describe per branch above
- src/engine/tests/harness-tools-read.test.ts: the one-path cases, now sent as paths

Gaps: none.

## NotesReadReport (Engine Tools, new)

### buildNoteText

```text
buildNoteText(path, contents)
  [y] contents blank -> the empty-note line
  [y] otherwise -> the naming line, then the body
```

### buildResult

```text
buildResult(outcomes)
  [y] no unread -> note texts joined by a blank line
  [y] failed -> "K of N notes were not read:" and its reason
  [y] skipped -> path, length, read it on its own
  [y] only unread -> the block alone
```

- src/engine/tools/note-reading/tests/notes-read-report.test.ts: one test per line above

Gaps: none.

## TextResult (Engine Tools)

### publishingEach

```text
publishingEach(result, lines)
  [y] first line -> summary, rest -> further lines
  [y] constructor default -> no further lines
```

- src/engine/tools/tests/harness-results.test.ts

Gaps: none.

## ToolDispatcher (Engine)

### publishFurtherProgressLines

```text
publishFurtherProgressLines(result)
  [i] not a TextResult -> nothing
  [y] each further line published after the summary
```

- src/engine/tests/edit-engine-read-several.test.ts: three Read steps in order; one Read step; one Grepped step

Gaps: the non-text kinds are reached only by the existing choose and command tests, which would show an extra step if this published one.

## ToolCatalogue (Engine Tools)

### read_note schema

- src/engine/tools/tests/tool-catalogue.test.ts: requires paths, a list of strings; no longer declares path; still requires applicable_skills beside paths

Gaps: none.

## SearchSection (Model Prompt)

### rules

- src/model/prompt/tests/system-prompt.test.ts: one substring per new rule under the grepping rule and the answer rules; the release-3 fixture test is unchanged and green

Gaps: the model's judgement under the rules is the Evals run, not the suite.
