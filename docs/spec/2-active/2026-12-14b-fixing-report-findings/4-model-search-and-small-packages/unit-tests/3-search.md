---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Search

Test files move to src/search/grep/tests/ with the files they test.

## GrepNarrowing

### admits, narrows, searchesASpan and describe

Test file: src/search/grep/tests/grep-narrowing.test.ts (new, from grep-request.test.ts).

Today's grep-request.test.ts describes at lines 14 to 199 move here whole and build GrepNarrowing directly. describe was GrepRequest.scopeDescription. No case is added or dropped.

```text
admits(path)  = byPattern && byList && !excluded
narrows()     = pattern || list non-empty || span || exclusion
describe()    = span (+ under pattern | among list) | pattern | n named notes | whole vault
                + " excluding <glob>" where an exclusion is set
```

## GrepRequest

### constructor, selectAdmitted and datesNotes

Test file: src/search/grep/tests/grep-request.test.ts. The selectAdmitted and datesNotes describes, at today's 200 and 253, stay, building GrepRequest with a GrepNarrowing. No new cases.

### narrows, searchesASpan and scopeDescription

No new cases. Each returns its narrowing's answer, which grep-narrowing.test.ts covers; note-grep.test.ts and engine's search tests reach them through the request.

## MatchTally

### describe

Test file: src/search/grep/tests/match-tally.test.ts (new, from search-hit.test.ts).

```text
describe()
  "<count> match" or "<count> matches"
  if outsideExcerpt > 0: append ", <outsideExcerpt> outside the excerpt"
```

```text
one match, none outside
  says 1 match
several matches, none outside
  says the count in matches
some matches outside the excerpt
  appends how many sit outside it
```

These are today's search-hit.test.ts tally cases, moved.

## SearchHit

### constructor, describe and describePath

Test file: src/search/grep/tests/search-hit.test.ts (moved). It keeps the dated case, which prefixes the date to the tally, and builds each hit with a MatchTally. describePath stays covered by search-report.test.ts's paths-only rows.

## NoteGrep

### find, and the matches sort key

Test files: src/search/grep/tests/note-grep.test.ts and note-grep-dated.test.ts (split). No new cases. The sort key's read of hit.tally.count is reached by the `sort: matches` case. The read-nothing, notesSearched and dateOrderUnavailable assertions change as [../design/9-grep-hits.md](../design/9-grep-hits.md) lists.

## SearchReport

### ofGrep and ofSpanGrep, with admittedNothing and lostDateOrder

Test file: src/search/tests/search-report.test.ts. The read-nothing rule moves here from NoteGrep, so its branches gain cases; the date-order caveat keeps its case, reached through two orders.

```text
admittedNothing = hits.notesAdmitted === 0 && request.narrows()
lostDateOrder   = requested by note_name_date && applied is not
```

```text
no note admitted, request narrowed
  says the narrowing matched none
no note admitted, request not narrowed
  reports the miss, not an empty narrowing
date order asked, path order applied
  leads with the date-order line
```

The first and third are today's cases rebuilt; the second is new, from note-grep.test.ts's case at 201.

## DailyNoteFormat

### dateOf and findDateInTail

Test file: src/search/daily-notes/tests/daily-note-format.test.ts. No new cases: dateOf's existing cases reach a tail dated with a year, by the year rule, with no tail, and the ISO fallback.

## ResultOrder

### sortedByDate

No new cases: the rename of its two parameters changes no branch.
