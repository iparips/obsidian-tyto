---
created: 2026-12-14
updated: 2026-12-14
---

# GrepHits: What A Grep Found, And Nothing It Was Asked

GrepHits (today GrepResult) holds seven fields. Three are copies or flags the report can work out from the request it already has. After this, GrepHits holds only facts about what the grep found, and SearchReport reads how the grep was asked from the request. The text the model reads is unchanged byte for byte. Paths are under src/search, after commit 8's move into grep/. Test lines are main's on 2026-12-14; by commit 13, commits 8 and 12 have moved note-grep.test.ts's into grep/tests and split them across note-grep.test.ts and note-grep-dated.test.ts, so find each by the assertion named.

## Today | New

| Field                  | Today                                                  | New                                                                                                  |
| ---------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `hits`                 | The hits shown, after the cap                          | Unchanged                                                                                            |
| `total`                | Matching notes before the cap                          | Unchanged                                                                                            |
| `pathsOnly`            | Copied from the request, read by SearchReport.rows     | Deleted: the report reads `request.pathsOnly`                                                        |
| `readNothing`          | Set where no note was admitted and the request narrows | Deleted: the report's `admittedNothing(request, hits)` is `notesAdmitted === 0 && request.narrows()` |
| `notesSearched`        | Notes the regex ran against                            | Renamed `notesAdmitted`: the notes the narrowing let through, which the regex then read              |
| `yearAssumed`          | A note was given a year by rule                        | Unchanged                                                                                            |
| `dateOrderUnavailable` | Date order asked for, but no note in scope is dated    | Replaced by `appliedOrder: ResultOrder`, the order the rows are in                                   |

```typescript
// search/grep/grep-hits.ts
export class GrepHits {
  constructor(
    readonly hits: readonly SearchHit[],
    readonly total: number,
    readonly notesAdmitted: number,
    readonly yearAssumed: boolean,
    readonly appliedOrder: ResultOrder,
  ) {}
  wasTrimmed(): boolean
}
```

Five parameters, suppressed per D4.4: each is a plain fact, and no two form a concept.

## Why Each Change Is Genuine

- pathsOnly and readNothing: gain C. The request decides both, and today NoteGrep copies them into the result for the report to read back. A change to either rule now touches the request and the report, not NoteGrep.
- notesAdmitted: gain R. "Searched" reads as "matched" to a reader; "admitted" is the word selectAdmitted and AdmittedPaths already use for the narrowing's step.
- appliedOrder: gain R and C. The result states a fact, the order its rows are in, rather than a failure. NoteGrep sets it to `ResultOrder.of('path')` where today it sets dateOrderUnavailable, and to the requested order otherwise. A later fallback, such as an unrecognised sort field, is reported from the same comparison without a new field.

## SearchReport

| Today                                           | New                                                                                                                   |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| ofGrep(pattern, result, scope?)                 | ofGrep(request, requestedOrder, hits, scope?)                                                                         |
| ofSpanGrep(pattern, result, scope)              | ofSpanGrep(request, requestedOrder, hits, scope)                                                                      |
| checks `result.readNothing`                     | private static admittedNothing(request, hits)                                                                         |
| `result.dateOrderUnavailable ? [NO_DATE_ORDER]` | `requestedOrder.ordersByNoteNameDate() && !hits.appliedOrder.ordersByNoteNameDate()`, as private static lostDateOrder |
| rows(result) reads `result.pathsOnly`           | rows(request, hits)                                                                                                   |
| foundNothing(pattern, notesSearched, scope?)    | foundNothing(pattern, notesAdmitted, scope?)                                                                          |

The pattern is read off the request. ofSpanGrep's miss still delegates to ofGrep with the same arguments.

## NoteGrep And The Engine Caller

- readNothing(request) becomes nothingAdmitted(order): `new GrepHits([], 0, 0, false, order)`. find takes the order already.
- capped(found, total, request, notesAdmitted, spanAssumedAYear, appliedOrder): six parameters, suppressed per D4.4, as is searched at five.
- engine's search-tools-service.ts: grep holds `const order = SearchToolsService.grepOrderOf(call)` and passes it to find and to reported; reported and reportOf take it and pass the request and order to SearchReport. Sub-spec 2 is on main, so this is this sub-spec's edit.

## Tests

| File                               | Lines                                          | Edit                                                                                                                          |
| ---------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| search/tests/search-report.test.ts | 77-169, the GrepResult builds and ofGrep calls | Build GrepHits in the new shape and pass a request and order; the read-nothing cases build a narrowed request with 0 admitted |
| search/tests/note-grep.test.ts     | 175, 201, 285, 439                             | `readNothing` becomes `notesAdmitted`: 0 at 175, 285 and 439; 201 asserts the count of notes the fixture admits               |
| search/tests/note-grep.test.ts     | 207, 433                                       | `notesSearched` becomes `notesAdmitted`                                                                                       |
| search/tests/note-grep.test.ts     | 407, 416                                       | `dateOrderUnavailable` becomes `appliedOrder`: `ResultOrder.of('path')` at 407, the requested order at 416                    |

The read-nothing rule moves from NoteGrep to SearchReport, so note-grep.test.ts's four read-nothing assertions now assert the count it rests on, and the rule itself gains cases in search-report.test.ts: [../unit-tests/3-search.md](../unit-tests/3-search.md). Unlike MatchTally's, these assertions change what they claim, because the branch moved. The build's self-review lists each for the user.
