---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: New Interfaces

The new folder search/daily-notes, in build order. Changes to existing files are in [6-interfaces-changes.md](6-interfaces-changes.md).

## search/daily-notes

src/search/daily-notes/note-date.ts, the date a path was given:

```typescript
export class NoteDate {
  constructor(
    readonly path: string,
    readonly isoDate: string,
    // True only where the year came from D8's rule: no year token, no year folder, no weekday.
    readonly yearAssumed: boolean,
  ) {}
}
```

src/search/daily-notes/candidate-years.ts and note-year-rule.ts, which years a yearless tail may take, in the order to try them:

```typescript
export class CandidateYears {
  constructor(
    readonly years: readonly number[],
    readonly assumed: boolean,
    // D8's bound, today plus 7 days. Null where the year is not assumed.
    readonly latest: Date | null,
  ) {}
}

export class NoteYearRule {
  // Called only for a format with no year token.
  static findCandidates(path: string, format: string, today: Date): CandidateYears
}
```

src/search/daily-notes/daily-note-format.ts, the vault's format, which dates a path:

```typescript
export class DailyNoteFormat {
  // Obsidian's own default, used when daily-notes.json or its format key is absent.
  static readonly DEFAULT = 'YYYY-MM-DD'

  constructor(readonly format: string) {}

  // Null for an undated note: no match, no round-tripping year, and no ISO date in the name.
  dateOf(path: string, today: Date): NoteDate | null
}
```

src/search/daily-notes/daily-note-span.ts, the from and to of a grep:

```typescript
export class DailyNoteSpan {
  private constructor(
    readonly from: string | null,
    readonly to: string,
    private readonly format: DailyNoteFormat,
    private readonly today: Date,
  ) {}

  // Success(null) when neither value was sent, whatever the format.
  static of(
    from: string | undefined,
    to: string | undefined,
    format: DailyNoteFormat | null,
    today: Date,
  ): Attempt<DailyNoteSpan | null>

  // The paths dated within the span, each dated once; undated paths are left out.
  findDatedIn(paths: readonly string[]): NoteDate[]
  describe(): string
}
```

src/search/daily-notes/daily-note-format-reader.ts, which TurnRunnerFactory calls once per turn:

```typescript
export class DailyNoteFormatReader {
  constructor(private vault: Vault) {}

  // Null where the vault dates no notes: the plugin is off or unlisted, or a file is not JSON.
  async read(): Promise<DailyNoteFormat | null>
}
```

src/search/daily-notes/daily-note-finder.ts, which resolve_date asks for a day's notes:

```typescript
export class DailyNoteFinder {
  constructor(private vault: Vault) {}

  // Every markdown note the format dates on isoDate, in path order.
  findNotesDated(isoDate: string, format: DailyNoteFormat, today: Date): NoteDate[]
}
```
