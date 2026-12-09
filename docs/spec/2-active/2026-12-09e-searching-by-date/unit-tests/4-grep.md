---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: The Span Grep

## NoteGrep

### find

In src/search/tests/note-grep.test.ts.

```text
selection = request.selectAdmitted(file paths)       // each path dated once, before any read
admitted = files where selection.includes(path)
cap = pathsOnly ? 50 : request.searchesASpan() ? 30 : 10
yearAssumed = selection.yearAssumed
```

```text
when a span is given
  reads only the notes dated in the span, from the journal root and the archive
  reads no undated note in the span's folders
  says it read nothing when no note is dated in the span, distinctly from no match
when more notes match than the cap, with a span
  caps the results at thirty
  says the cap trimmed them past thirty
  caps paths alone at fifty
when more notes match than the cap, without a span
  still caps at ten, as today
when the format names no year and no weekday
  marks the result's year as assumed
when the format names a weekday
  leaves the result's year unmarked
```

## SearchReport

### ofSpanGrep

In src/search/tests/search-report.test.ts.

```text
readNothing -> "no daily notes are dated <scope>, so nothing was read for the pattern"
total == 0 -> ofGrep(pattern, result, scope)
else -> "searched the N daily notes dated <scope>", assumed-year line if any, then ofGrep's rows
```

```text
leads with the span and the number of dated notes searched
lists the hits after that line, as ofGrep does
adds the assumed-year line only where the result says the year was assumed
says no daily notes are dated in the span when nothing was read, with no glob diagnosis
keeps ofGrep's miss line, with its count of notes read, when nothing matched
```

## SearchToolsService

### grep

In src/engine/tests/harness-tools-grep-span.test.ts, a new file beside harness-tools-grep.test.ts, which keeps its cases unchanged. toolsOf takes a clock fixed at 2026-11-19, and the turn is aTurnState with the vault's DailyNoteFormat.

```text
span = DailyNoteSpan.of(from, to, turn.dailyNoteFormat, now)
span failed -> Refusal(reason)
request = GrepRequest(..., span); outcome = noteGrep.find(request, order)
record paths; report with ofSpanGrep when a span, ofGrep otherwise
step line = ProgressLine.grepped(pattern, request.scopeDescription(), total)
```

```text
when the model greps a month, from 2026-10-19 to 2026-11-19, in the sample vault's shape
  returns the archived Week-44 note and the Week-47 note
  returns no note from September
  names the span in its step line
  records the returned paths, so open_note and choose_note accept them
when only from is sent
  searches up to the clock's today, not the system's
when from is "last month"
  refuses with the expected format, and reads no note
when from is later than to
  refuses, naming both
when the turn holds no format
  refuses a grep with from and to, saying the vault dates no notes
  runs a grep without them, as today
```
