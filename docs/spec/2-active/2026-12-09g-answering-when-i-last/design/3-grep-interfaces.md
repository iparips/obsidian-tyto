---
created: 2026-12-09
updated: 2026-12-09
---

# New Interfaces: Grep, Tags And Tools

Continues [2-interfaces.md](2-interfaces.md), in build order.

## GrepRequest (Search), two parameters and one method added

The dating comes before the exclusion because commit 1 adds it and commit 5 appends the exclusion, so neither reorders the other.

```ts
constructor(
  readonly pattern: string,
  readonly pathPattern: string | null,
  readonly paths: readonly string[],
  readonly pathsOnly: boolean,
  readonly span: DailyNoteSpan | null = null,
  private readonly dating: DailyNoteDating | null = null,
  readonly excludePathPattern: string | null = null,
)

// False where the vault dates no notes, so a date order cannot be honoured.
datesNotes(): boolean
```

The exclusion compiles once through PathPattern.compile, as path_pattern does. admits() gains a third clause, not excluded. narrows() is true where an exclusion was sent, so a grep that excluded everything reaches the read-nothing message. scopeDescription() appends " excluding <glob>" after whatever it says today, span forms included.

selectAdmitted() dates the narrowed paths: through the span where there is one, unchanged, else through the dating where there is one. It passes the dates to AdmittedPaths. yearAssumed stays the span's alone.

## GrepResult (Search), one parameter added

```ts
// A note_name_date sort in a vault that dates no notes, so the rows are in path order.
readonly dateOrderUnavailable: boolean = false,
```

NoteGrep sets it to order.ordersByNoteNameDate() && !request.datesNotes(). It sets yearAssumed to the selection's, or to whether any hit shown carries an assumed year. NoteGrep's SORT_KEYS gains noteNameDate, reading dated.hit.date?.isoDate ?? null.

## TagReader (Search), one constant and one method added

```ts
// Ten, the cap on a grep's excerpt rows: the tag lines trail a result, they are not a listing.
export const MAX_GREP_TAGS = 10

// Tags whose name, without its #, the grep's pattern matches case-insensitively.
// The pattern is compiled here without the g flag, so test() carries no lastIndex between tags.
findTagsMatching(pattern: string): TagListResult
```

It shares the private tally and sort with findTags, so the tally stays private. A pattern that will not compile returns an empty result; the grep has already refused one before this is called.

## TagReport (Search), one method added

```ts
// The matching tags: block a grep result ends with, built from list_tags's row format.
static buildMatchingBlock(result: TagListResult): string
```

## SearchToolsService (Engine), private changes only

- grep() reads nowFn once and hands that today to the span and to DailyNoteDating.of(turn.dailyNoteFormat, today).
- requestOf() reads exclude_path_pattern and takes the dating.
- A grepOrderOf() passes 'modified' as fieldWhenUnsent. glob keeps orderOf(), unchanged.
- reported() takes the TagListResult and joins TagReport.buildMatchingBlock after the report.

The file was 115 lines with 15 of imports. These changes bring it to 132 lines with 17 of imports, so 115 of code, inside the 120-line limit.
