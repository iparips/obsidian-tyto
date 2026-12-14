# Test Coverage: Search

## GrepNarrowing (Search Grep, new)

```text
admits = byPattern && byList && !excluded              [y]
  empty list is no filter                              [y]
  exclusion that will not compile excludes nothing     [y]
narrows: pattern | list | span | exclusion | none      [y]
searchesASpan: span | none                             [y] [y]
describe: span (+ under | among) | pattern | list | vault, + excluding   [y]
```

Tests: grep-narrowing.test.ts, moved from grep-request.test.ts.

## GrepRequest (Search Grep)

```text
selectAdmitted: span -> dated in span                  [y]
                no span -> narrowed, dated by dating   [y]
datesNotes: dating | none                              [y] [y]
narrows, searchesASpan, scopeDescription: forward      [i]
```

Tests: grep-request.test.ts; the forwards through note-grep*.test.ts and harness-tools-grep*.test.ts.

## MatchTally and SearchHit (Search Grep)

```text
MatchTally.describe: 1 match | n matches               [y] [y]
                     + ", k outside the excerpt"       [y]
SearchHit.describeTally: dated | undated               [y] [i]
```

Tests: match-tally.test.ts, search-hit.test.ts; the undated row through search-report.test.ts.

## NoteGrep (Search Grep)

```text
find: nothing admitted -> nothingAdmitted(order)       [y]
appliedOrderOf: date order without dating -> path      [y]
                else -> requested order                [y]
sort key reads hit.tally.count                         [y]
```

Tests: note-grep.test.ts, note-grep-dated.test.ts.

## SearchReport (Search)

```text
admittedNothing: 0 admitted && narrowed                [y]
                 0 admitted, not narrowed -> miss      [y]
lostDateOrder: requested by date, applied by path      [y]
rows: request.pathsOnly | excerpts                     [y] [y]
ofSpanGrep: admitted nothing | missed | found          [y] [y] [y]
```

Tests: search-report.test.ts.

## DailyNoteFormat (Search Daily Notes)

```text
dateOf = findDateInTail ?? dateByIsoInName             [y]
findDateInTail: no tail -> null                        [y]
                year token | year rule                 [y] [y]
```

Tests: daily-note-format.test.ts, unchanged.
