---
created: 2026-12-14
updated: 2026-12-14
---

# Search: The Grep Sub-folder And Its Values

Search's eight files with findings. Two genuine splits, GrepNarrowing and MatchTally, take search/models from 9 files to 11, so grep's files move into a sub-folder of their own. Paths are under src/search.

## Findings And Their Fixes

| File                             | Finding                                 | Fix                                              | Gain     |
| -------------------------------- | --------------------------------------- | ------------------------------------------------ | -------- |
| models/grep-request.ts           | constructor, 7 params                   | GrepNarrowing takes the four narrowings          | R        |
| models/search-hit.ts             | constructor, 5 params                   | MatchTally takes score and matchesOutsideExcerpt | R, C     |
| models/search-hit.ts             | describePath unused                     | Called in SearchReport.rows: per D5              | D5       |
| models/grep-result.ts            | Result suffix                           | Rename GrepHits                                  | M        |
| models/grep-result.ts            | constructor, 7 params                   | Suppress                                         | S (D4.4) |
| models/glob-result.ts            | Result suffix; wasTrimmed unused        | Rename GlobMatches; wasTrimmed per D5            | M, D5    |
| models/tag-list-result.ts        | Result suffix                           | Rename TagListing                                | M        |
| note-grep.ts                     | searched: 22 lines, 5 params; capped: 6 | Suppress                                         | S (D4.4) |
| models/result-order.ts           | dateOf, pathOf; SortField unused export | dateOfFn, pathOfFn; drop the export              | M        |
| daily-notes/daily-note-format.ts | max-depth, line 24                      | Extract findDateInTail                           | R        |

## The New Layout

| Folder         | Today                                                                                                                      | New                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| search/        | note-excerpt, note-glob, note-grep, note-reader, search-report, tag-reader, tag-report                                     | note-glob, note-reader, search-report, tag-reader, tag-report                                                    |
| search/models/ | admitted-paths, glob-result, grep-request, grep-result, path-pattern, result-order, search-hit, tag-count, tag-list-result | glob-matches, path-pattern, result-order, tag-count, tag-listing                                                 |
| search/grep/   | none                                                                                                                       | index, note-grep, note-excerpt, grep-request, grep-narrowing, grep-hits, search-hit, match-tally, admitted-paths |

Grep's values move beside the one service that reads them, per the code-generation skill's subdomain-first rule. search/grep/ is not a models folder, so engine reaches it through search/index.ts, which re-exports grep/index.ts by name: NoteGrep, GrepRequest, GrepNarrowing, GrepHits, SearchHit and MatchTally. TagListing and GlobMatches stay in search/models and are imported by path. Tests follow: search/grep/tests/ takes the tests of each moved file.

## GrepRequest And GrepNarrowing

| Today                                                                                 | New                                                                     |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| GrepRequest(pattern, pathPattern, paths, pathsOnly, span, dating, excludePathPattern) | GrepRequest(pattern, narrowing, pathsOnly, dating = null)               |
| GrepRequest: admits, admitsByPattern, admitsByList, isExcluded                        | GrepNarrowing: admits and its three private predicates                  |
| GrepRequest: describeNarrowing, describeNarrowingWithinSpan, scopeDescription         | GrepNarrowing.describe; GrepRequest.scopeDescription returns it         |
| GrepRequest: narrows, searchesASpan                                                   | GrepNarrowing owns both; GrepRequest's keep their names and return them |
| GrepRequest: selectAdmitted, selectDated, datesNotes                                  | Unchanged, reading narrowing.admits and narrowing.span                  |

Gain R: the comments already call these "the two narrowings", and half the class is about them. GrepRequest keeps narrows, searchesASpan and scopeDescription because note-grep.ts and engine's search-tools-service.ts call them on the request.

```typescript
// search/grep/grep-narrowing.ts (new)
// Where a grep may look: a path pattern, a list of paths, a span of daily notes
// and an exclusion. Each given narrowing applies, so the model gets the intersection.
export class GrepNarrowing {
  constructor(
    readonly pathPattern: string | null,
    readonly paths: readonly string[],
    readonly excludePathPattern: string | null,
    readonly span: DailyNoteSpan | null = null,
  )

  admits(path: string): boolean
  narrows(): boolean
  searchesASpan(): boolean
  // Today's scopeDescription body: the span, pattern or list, then any exclusion.
  describe(): string
}
```

The constructor compiles the two patterns, as GrepRequest's does today.

## SearchHit And MatchTally

| Today                                                                   | New                                                            |
| ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| SearchHit(path, score, excerpt, date = null, matchesOutsideExcerpt = 0) | SearchHit(path, tally, excerpt, date = null)                   |
| SearchHit: describeTally, describeOutside, static matchCount            | MatchTally.describe; SearchHit.describeTally prefixes the date |
| NoteGrep's sort key reads hit.score                                     | Reads hit.tally.count                                          |

Gain R and C: the count and the matches outside the excerpt are printed as one phrase, "3 matches, 2 outside the excerpt", and a change to that phrase now touches one class.

```typescript
// search/grep/match-tally.ts (new)
// How often a pattern matched one note, and how many of those the excerpt leaves out.
export class MatchTally {
  constructor(
    readonly count: number,
    readonly outsideExcerpt: number = 0,
  )

  describe(): string
}
```

## The Renames

GrepResult becomes GrepHits, GlobResult GlobMatches and TagListResult TagListing, each in a file named for it. Fields and methods keep their names. Every hit of the old names goes, per the code-generation skill's rename workflow, including test names and comments such as tag-list-result.ts's "in the shape GlobResult holds".

## daily-note-format.ts

dateOf's nested if becomes `return this.findDateInTail(path, today) ?? DailyNoteFormat.dateByIsoInName(path)`. findDateInTail holds today's getTail and the year-token choice, returning null where there is no tail. Gain R: the name says it reads the date off the name's tail before falling back to an ISO date.

## Tests

- note-grep.test.ts, 320 counted lines, splits in two. note-grep.test.ts keeps the describes at 41 to 258; note-grep-dated.test.ts takes 259 onwards: spans, formats, dating and exclusion. The vault fixture and helpers at lines 11 to 40 move to src/testUtils/note-grep-fixtures.ts.
- grep-request.test.ts: the describes at 14 to 199 test narrowing and move to grep-narrowing.test.ts, building GrepNarrowing. The selectAdmitted and datesNotes describes, at 200 and 253, stay and build GrepRequest with a GrepNarrowing.
- note-grep.test.ts builds GrepRequest with the old shape in aRequest at line 39 and at 275, 283, 297, 323, 334, 343 and 422; each takes a GrepNarrowing. It reads `hit.score` at 57 and `matchesOutsideExcerpt` at 101, 107 and 115, which become `hit.tally.count` and `hit.tally.outsideExcerpt`.
- Those four reads are assertions whose expression changes while the value asserted does not. The parent forbids changing an assertion; this is the narrowest reading that lets MatchTally exist, and the build's self-review lists each one for the user.
- search-hit.test.ts moves to grep/tests and builds its hits with MatchTally.
- tag-reader.test.ts line 134: the for loop becomes Array.from over MAX_TAG_RESULTS indices with forEach. Gain M.
- search-report.test.ts and tag-report.test.ts take the new names and constructors.
