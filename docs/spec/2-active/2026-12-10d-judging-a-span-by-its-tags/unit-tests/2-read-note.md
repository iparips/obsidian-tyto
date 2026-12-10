---
created: 2026-12-10
updated: 2026-12-10
---

# Unit Tests: read_note

## NoteReadToolService

### readNotes

Through HarnessToolsService.execute (Engine Tools), so routing is covered too. src/engine/tests/harness-tools-read.test.ts keeps its cases with paths: [path] and its MILK_READ expectation unchanged. The rest go in src/engine/tests/harness-tools-read-several.test.ts (new).

```text
if paths is not a list of strings: refuse, naming the list shape
dedupe paths, keeping first occurrences
if empty: refuse; if over MAX_PATHS_PER_READ: refuse, naming the cap
if one path: readOne, as today
otherwise for each path, in order:
  read through readContents
  failed -> NoteReadFailed
  over MAX_BATCHED_NOTE_LENGTH -> NoteSkippedForLength, record in pathsReturnedByVault
  else -> NoteRead, record in pathsReturnedByVault and notesRead
if no NoteRead: refuse with NotesReadReport.buildResult
else TextResult.publishingEach(buildResult, one ProgressLine.read per NoteRead)
```

```text
paths sent as one string
  refuses, naming a list of note paths
  records nothing
paths empty
  refuses, saying paths is empty
31 distinct paths
  refuses, naming the cap of 30 and another call in the same step
  reads no note
30 distinct paths
  reads all 30
the same path twice
  reads it once, as a one-path read
one path
  returns the contents under the line naming the note, as before
  returns a note over 20,000 characters whole
several paths, all resolving
  returns each note under its naming line, in the order sent, a blank line between
  records each in notesRead with the contents it returned
  records each in pathsReturnedByVault
  publishes one Read progress line per note, in order, each naming its note
  reads the turn's own note from its editor, as a one-path read does
  says an empty note is empty, as a one-path read does
one of several does not resolve
  leads with 1 of N notes were not read, then no note at that path
  still returns the others
  records nothing for the missing path
one of several is over 20,000 characters
  names it with its length and says to read it on its own
  records it in pathsReturnedByVault but not in notesRead
  publishes no Read line for it
a note of exactly 20,000 characters among several
  reads it
no path of several is read
  refuses, with the unread block as its reason
  records nothing
```

## NotesReadReport

src/engine/tools/note-reading/tests/notes-read-report.test.ts (new).

### buildNoteText

```text
contents present
  puts them under Contents of PATH (this line is not part of the note):
contents empty or whitespace
  says the note is empty and the read succeeded
```

### buildResult

```text
switch on each outcome's kind, collecting unread lines and note texts
unread lines non-empty -> lead with the count line and the lines, then a blank line
join note texts with a blank line
```

```text
every outcome a NoteRead
  returns the note texts joined by a blank line, with no unread block
a NoteReadFailed among them
  leads with 1 of 3 notes were not read and the reason line
a NoteSkippedForLength among them
  names the path, its length and read it on its own
only unread outcomes
  returns the unread block alone
```
