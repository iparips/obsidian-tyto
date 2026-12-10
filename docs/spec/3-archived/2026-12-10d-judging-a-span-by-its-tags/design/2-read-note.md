---
created: 2026-12-10
updated: 2026-12-10
---

# read_note Takes Several Paths

## The Schema

paths replaces path. One required list argument, rather than path and paths both optional:

- RequiredArgumentsChecker (Engine) reads required from TOOL_SCHEMAS. With two optional arguments, a call sending neither passes it, and every call sending both needs a rule.
- The prompt asks for one read_note call per judgement question. A path argument beside paths keeps offering the one-call-per-note shape that D7 retires.
- choose_note already takes paths as a list of strings, so the shape is one the model knows.

The cost is the tests that build read_note with arguments: 19 calls in 9 test files (grep "'read_note', {" under src). Those that execute the call change to paths: [...]; those that only build a ToolCall for history or spend can keep path, since nothing reads it.

```typescript
{
  name: READ_NOTE,
  description:
    'Read notes in full, by paths a search returned. Send every note you mean to read in one call, up to 30: each comes back under a line naming it. This does not change the note the edit tools write to.',
  parameters: {
    type: 'object',
    properties: {
      paths: {
        type: 'array',
        items: { type: 'string' },
        description:
          'The note paths exactly as a search returned them, at most 30. In a read of several, a note over 20,000 characters is skipped and named; read it on its own to get it whole.',
      },
    },
    required: ['paths'],
  },
},
```

## What readNotes Does

In order, each step returning where it applies:

1. paths not a list of strings (declaresStringsArgument false): refuse with `read_note takes paths as a list of note paths, such as ["Journal/todo.md"]`. RequiredArgumentsChecker checks a list for presence only, so a list sent as one string reaches here.
2. Duplicates dropped, first occurrence kept. Empty: refuse with `paths is empty; send the paths of the notes to read`.
3. Over 30: refuse with `read_note reads at most 30 notes per call; send the rest as another read_note call in the same step`.
4. One path: today's readNote, moved unchanged. A missing note is refused, and a note of any length comes back whole.
5. Several: each path read through readContents, so the turn's own note still reads from its editor. Each becomes a NoteReadOutcome, in the order sent.

| Outcome              | When                             | pathsReturnedByVault | notesRead | Progress line |
| -------------------- | -------------------------------- | -------------------- | --------- | ------------- |
| NoteRead             | read, 20,000 characters or fewer | recorded             | recorded  | Read          |
| NoteSkippedForLength | read, over 20,000 characters     | recorded             | not       | none          |
| NoteReadFailed       | NoteReader failed                | not                  | not       | none          |

A skipped note is recorded as returned because the vault answered for it, which is what that repository means. A whole-note write still needs it read alone first, since notesRead does not hold it.

Where no outcome is a NoteRead, the call is refused with the result text, so the lookup is not recorded and the retry it asks for runs. Otherwise it returns TextResult.publishingEach with one ProgressLine.read per NoteRead.

## The Result Text

A read of several, where one path did not resolve and one note was long:

```text
2 of 4 notes were not read:
- no note at Journal/Weekly/Week-43/10-32-Fri.md
- Meetings/Quarterly planning.md is 24310 characters, too long to read with other notes; read it on its own

Contents of Journal/Weekly/Week-43/10-22-Thu.md (this line is not part of the note):
# 10-22-Thu
...

Contents of Journal/Weekly/Week-43/10-23-Fri.md (this line is not part of the note):
# 10-23-Fri
...
```

- The unread block leads, so a reader of a long result meets it before the bodies. It is absent when every note was read.
- A failed line is NoteReader's own message, which already names the path.
- Each note's text is buildNoteText, the one-path text: a body under its naming line, or the empty-note line. Notes are joined by a blank line.

## Several Progress Lines From One Call

TextResult (Engine Tools) gains publishFurtherProgressLines, defaulted empty, so every existing construction is unchanged. publishingEach puts the first line in publishStepSummary and the rest in the new field. ToolDispatcher (Engine) publishes the further lines straight after the summary, so the panel and the transcript list one Read line per note, in the order sent. Each Read line carries its note, as today's does.

## Repeats And Overlaps

ToolCall.isLookup (Model) is unchanged and already covers read_note. LookupsAnsweredRepository (Engine Turn) keys a lookup on its arguments as sent, so:

- The same paths in the same order, with nothing written since, is refused as a repeated lookup.
- A reordered or overlapping list runs. An overlapping note is read again, recorded again (the latest read wins) and gets a second Read line.
- One path after a read of several runs, which is what reading a skipped note alone needs.

Refusing an overlap would need a per-path record and a call that is half refused. The cost of letting it run is context, not correctness; the design assumption in [../decisions/3-design.md](../decisions/3-design.md) says what changes if models resend lists.

## Where The Read Lives

The read moves out of HarnessToolsService (Engine Tools) into a note-reading folder under engine/tools. Its file is 145 lines today, and engine/tools already holds 11 files against the limit of 10. The signatures are in [3-read-note-interfaces.md](3-read-note-interfaces.md).
