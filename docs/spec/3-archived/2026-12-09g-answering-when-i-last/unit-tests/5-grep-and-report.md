---
created: 2026-12-09
updated: 2026-12-09
---

# Grep And Report

## SearchHit

Tested through search-report.test.ts, which already builds rows from hits.

### describe

```text
tally = date ? `${date.isoDate}, ${matchCount}` : matchCount
`${path} (${tally}): ${excerpt}`
```

### describePath

```text
date ? `${path} (${date.isoDate})` : path
```

## NoteGrep

note-grep.test.ts. The FakeVault gains a daily note in the sample format; requests take a dating from aDailyNoteDating.

### find

```text
selection = request.selectAdmitted(paths)
each hit = new SearchHit(path, count, excerpt, selection.getDateOf(path))
sorted by order, with noteNameDate reading hit.date
yearAssumed = selection.yearAssumed || shown hits some date.yearAssumed
dateOrderUnavailable = order.ordersByNoteNameDate() && !request.datesNotes()
```

```text
a request with a dating
  gives each dated hit its date
  gives an undated hit no date
  sorted by note_name_date
    returns the newest dated hit first
    returns undated hits after the dated ones
    caps after sorting, so the newest survive the cap
a request with no dating, sorted by note_name_date
  returns hits in path order
  marks the date order unavailable
a request with no dating, sorted by modified
  does not mark the date order unavailable
a yearless format with no year folder
  marks the year assumed where a hit shown carries an assumed year
  does not mark it where no hit is dated
an exclusion
  leaves excluded notes out of the total
  leaves them out of notesSearched
  excluding every admitted note
    returns readNothing
an invalid expression
  refuses, as today
```

## SearchReport

search-report.test.ts.

### ofGrep

```text
readNothing -> readNothing(scope), as today
total 0 -> foundNothing, as today
else [NO_DATE_ORDER if dateOrderUnavailable, ASSUMED_YEAR if yearAssumed, ...rows, ...trimmed]
rows: pathsOnly ? hit.describePath() : hit.describe()
```

```text
hits found
  a dated hit with excerpts
    writes its date before the match count
  a dated hit, paths only
    writes the path, then its date in parentheses
  an undated hit
    writes the row as today
  the date order unavailable
    leads with the line saying the vault dates no notes
  a year assumed, no span
    leads with the assumed-year line
nothing found
  writes no date lines
```

### ofSpanGrep

```text
[spanLine, ...ofGrep lines]; ASSUMED_YEAR now comes from ofGrep
```

```text
a year assumed
  writes the span line, then the assumed-year line once, then the rows
no year assumed
  writes the span line, then the rows, as today
```
