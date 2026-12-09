---
created: 2026-12-09
updated: 2026-12-09
---

# Test Coverage: Dating And The Span

## DailyNoteFormat (Search, new)

### dateOf

```text
dateOf(path, today)
  [y] fewer segments than the format -> skip to ISO-in-name
  [y] year token -> strict parse, round trip -> NoteDate, not assumed
  [y] no year token, tail not shaped like the format -> null
  [y] year folder -> that year alone
  [y] weekday token -> nearest year whose weekday fits, ahead or behind
  [y] neither -> latest year up to today plus 7, assumed
  [y] round trip fails on a wrong week -> undated
  [y] ISO date in the filename -> NoteDate, not assumed
  [y] nothing -> null
```

- daily-note-format.test.ts: every case in unit-tests/2-dating.md, plus two that pin moment 2.31.0's year and weekday behaviour.

Gaps: none.

## DailyNoteFormatReader (Search, new)

### read

```text
read()
  [y] core-plugins.json missing -> null
  [n] core-plugins.json not JSON -> null
  [y] object with daily-notes false -> null
  [y] list naming daily-notes -> on
  [y] daily-notes.json missing -> DEFAULT
  [y] not JSON -> null
  [y] format missing or empty -> DEFAULT
  [y] reads under vault.configDir
```

- daily-note-format-reader.test.ts: nine cases.

Gaps: core-plugins.json that is not JSON shares the null path with a missing file, and the plan lists no case for it.

## DailyNoteFinder (Search, new)

### findNotesDated

```text
findNotesDated(isoDate, format, today)
  [y] dated that day, two folders -> both, in path order
  [y] none dated -> []
  [y] undated note in the week folder -> left out
```

- daily-note-finder.test.ts: three cases.

Gaps: none.

## DailyNoteSpan (Search, new)

### of, findDatedIn, describe

```text
of(from, to, format, today)
  [y] neither -> success(null), format not read
  [y] not YYYY-MM-DD, or not a real day, or not padded -> refused
  [y] from later than to -> refused, naming both
  [y] from alone, later than today -> refused, naming today
  [y] no format -> refused, plugin off
  [y] from alone -> to is today
  [y] to alone -> from null
findDatedIn(paths)
  [y] on from, on to -> kept
  [y] day before from, day after to, undated -> left out
  [y] no from -> every dated note up to to
  [y] each kept date carries its own yearAssumed, assumed and not in one list
describe()
  [y] from and to; [y] to alone
```

- daily-note-span.test.ts: twenty cases.

Gaps: none.

## GrepRequest, NoteGrep And SearchReport (Search)

```text
GrepRequest.selectAdmitted: [y] span in, out and undated, [y] span and pattern intersect, [y] no span, [y] year assumed
GrepRequest.scopeDescription: [y] span, [y] under pattern, [y] among named notes, [y] to alone
GrepRequest.searchesASpan: [y] with and without a span
NoteGrep.capOf: [y] 30 with a span, [y] 50 paths alone, [y] 10 without, as before
NoteGrep.searched: [y] yearAssumed set, [y] unset; [y] reads only dated notes in span
SearchReport.ofSpanGrep: [y] read nothing, [y] miss keeps ofGrep, [y] hits lead with span, [y] assumed line
```

- grep-request.test.ts, note-grep.test.ts and search-report.test.ts: new describes beside the existing ones, which pass unchanged.

Gaps: the singular "1 daily note" lead line is tested only through SearchToolsService.
