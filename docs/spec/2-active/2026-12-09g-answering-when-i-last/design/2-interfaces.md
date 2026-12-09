---
created: 2026-12-09
updated: 2026-12-09
---

# New Interfaces: Dating And Order

In build order, continued in [3-grep-interfaces.md](3-grep-interfaces.md). Every new constructor parameter is appended and defaulted, so no existing call site changes.

## DailyNoteDating (Search, new)

src/search/daily-notes/daily-note-dating.ts. The vault's format with the turn's today, which its year rule reads: the pair a grep with no span needs to date a path.

```ts
export class DailyNoteDating {
  private constructor(
    private readonly format: DailyNoteFormat,
    private readonly today: Date,
  ) {}

  // Null where the vault dates no notes, so a caller outside search never constructs one.
  static of(format: DailyNoteFormat | null, today: Date): DailyNoteDating | null

  // Each path dated once by DailyNoteFormat.dateOf; an undated path is left out.
  findDatesIn(paths: readonly string[]): NoteDate[]
}
```

## AdmittedPaths (Search), one parameter and one method added

```ts
constructor(
  paths: readonly string[],
  readonly yearAssumed: boolean = false,
  dates: readonly NoteDate[] = [],
)

// Null for an undated path, and for any path where the grep dated nothing.
getDateOf(path: string): NoteDate | null
```

## SearchHit (Search), one parameter and one method added

```ts
constructor(
  readonly path: string,
  readonly score: number,
  readonly excerpt: string,
  readonly date: NoteDate | null = null,
)

// The paths_only row: the path, then (YYYY-MM-DD) where the hit is dated.
describePath(): string
```

describe() keeps its signature. A dated hit's tally reads (2026-11-14, 2 matches).

## ResultOrder (Search), changed signatures

```ts
export interface SortKeys<T> {
  path: (item: T) => string
  modified?: (item: T) => number
  matches?: (item: T) => number
  // Null for an undated item, which sorts after every dated one in either direction.
  noteNameDate?: (item: T) => string | null
}

export type SortField = 'path' | 'modified' | 'matches' | 'note_name_date'

// fieldWhenUnsent applies only where no sort was sent; an unrecognised one still falls back to path.
static of(sort?: string, order?: string, fieldWhenUnsent: SortField = 'path'): ResultOrder

ordersByNoteNameDate(): boolean
```

SortField is exported so the grep's caller can name its default. note_name_date stays out of ASCENDING_BY_DEFAULT, so it is descending unless ascending is sent. A caller supplying no noteNameDate key falls back to path, as matches does for a glob.
