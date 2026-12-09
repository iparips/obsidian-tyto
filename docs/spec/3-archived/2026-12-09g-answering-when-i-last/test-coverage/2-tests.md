# Test Coverage By Method

Legend: [y] covered directly, [n] not covered, [i] indirect or incidental.

## DailyNoteDating And AdmittedPaths (Search)

```text
of(format, today)
  [y] format null -> null
  [y] else a dating
findDatesIn(paths)
  [y] dated by the format, an ISO name, or an assumed year
  [y] undated left out
getDateOf(path)
  [y] the date, or [y] null for an undated path, [y] null with no dates
```

Tests: daily-note-dating.test.ts, admitted-paths.test.ts.

## GrepRequest (Search)

```text
admits: [y] pattern, [y] list, [y] not excluded, [y] uncompilable exclusion excludes nothing
narrows: [y] exclusion alone is a narrowing
scopeDescription: [y] no exclusion as today, [y] vault, [y] pattern, [y] span, each excluding the glob
selectAdmitted
  [y] span: dated paths, assumed year, dates held
  [y] no span: every narrowed path, dates from the dating, no assumed year
  [y] neither: no dates
  [y] exclusion inside a span
datesNotes: [y] true, [y] false
```

Tests: grep-request.test.ts.

## ResultOrder (Search)

```text
of(sort, order, fieldWhenUnsent)
  [y] unsent -> fieldWhenUnsent, [y] unrecognised -> path, [y] note_name_date accepted
sorted
  [y] note_name_date with a key: dated by date in direction, ties by path, undated last by path
  [y] note_name_date without a key -> path
ordersByNoteNameDate: [y] true, [y] false
```

Tests: result-order.test.ts.

## NoteGrep (Search)

```text
find
  [y] each hit carries selection.getDateOf(path)
  [y] sorted by note_name_date, capped after the sort
  [y] dateOrderUnavailable = date sort && !datesNotes, [y] false for another field
  [y] yearAssumed from a shown hit, [y] not where no hit is dated
  [y] exclusion out of total, notesSearched, and readNothing when it removes all
```

Tests: note-grep.test.ts.

## SearchHit And SearchReport (Search)

```text
describe: [y] dated tally, [y] undated as today
describePath: [y] dated, [i] undated via the paths_only engine tests
ofGrep: [y] NO_DATE_ORDER first, [y] ASSUMED_YEAR, [y] no date lines when nothing found
ofSpanGrep: [y] span line, assumed-year line once, rows; [y] existing tests unedited
```

Tests: search-report.test.ts.

## TagReader And TagReport (Search)

```text
findTagsMatching: [y] counts, [y] case, [y] alternation, [y] no #, [y] every tag in a row,
  [y] top ten, [y] total, [y] none, [y] uncompilable
buildMatchingBlock: [y] rows, [y] trimmed line, [y] none
```

Tests: tag-reader.test.ts, tag-report.test.ts.

## SearchToolsService (Engine)

```text
grep
  [y] no sort -> modified, newest first; [y] glob keeps path
  [y] exclusion leaves notes out and names itself in the step line
  [y] block after hits, [y] after a no-match line, [y] after read-nothing
  [i] refusal carries no block: the invalid-expression test asserts the whole string
  [y] note_name_date with a format names each date
```

Tests: harness-tools-grep.test.ts, harness-tools-grep-span.test.ts, harness-tools-glob.test.ts, tool-catalogue.test.ts.
