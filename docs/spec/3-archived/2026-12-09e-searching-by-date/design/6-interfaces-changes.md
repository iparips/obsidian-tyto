---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Changed Interfaces

New signatures on existing files, and the one new model file, in build order. The new search/daily-notes types are in [5-interfaces-dating.md](5-interfaces-dating.md).

## search, changed

src/search/models/grep-request.ts gains a fifth constructor parameter and two methods:

```typescript
    readonly span: DailyNoteSpan | null = null,

  searchesASpan(): boolean
  // The two narrowings, then the span over what they left, dating each path once.
  selectAdmitted(paths: readonly string[]): AdmittedPaths
```

admits is unchanged and still applies the two narrowings alone. narrows and scopeDescription keep their signatures and take the span into account.

src/search/models/admitted-paths.ts (new), what selectAdmitted answers:

```typescript
export class AdmittedPaths {
  constructor(paths: readonly string[], readonly yearAssumed: boolean = false)

  includes(path: string): boolean
}
```

src/search/models/grep-result.ts gains a sixth constructor parameter:

```typescript
    readonly yearAssumed: boolean = false,
```

src/search/note-grep.ts gains a constant beside MAX_HITS:

```typescript
// A month of daily notes, since a span grep is usually a question about one.
const MAX_SPAN_HITS = 30
```

src/search/search-report.ts gains one static method:

```typescript
  static ofSpanGrep(pattern: string, result: GrepResult, scope: string): string
```

## model, changed

src/model/span-phrase-reader.ts (new):

```typescript
// The spans chrono misreads, caught before it sees the phrase.
export class SpanPhraseReader {
  static findSpan(phrase: string, now: Date): CalendarSpan | null
}
```

src/model/calendar-span.ts gains a factory, the union's tag, a narrowing that answers false, and the span as dates for the step line:

```typescript
  readonly kind = 'span' as const

  static ofRolling(phrase: string, first: Date, today: Date): CalendarSpan
  hasFailed(): this is never
  // "2026-10-19 to 2026-11-19", the step line's detail.
  isoRange(): string
```

src/model/resolved-date.ts and the UnresolvedDate class in relative-date-resolver.ts each gain the tag, and the union gains CalendarSpan:

```typescript
  readonly kind = 'day' as const          // ResolvedDate
  readonly kind = 'unresolved' as const   // UnresolvedDate

export type DateResolution = ResolvedDate | CalendarSpan | UnresolvedDate
```

## engine, changed

src/engine/turn/turn-runner-factory.ts appends a constructor parameter after nowMsFn:

```typescript
    // Read once per turn, and only with search on. Null dates no note.
    private dailyNoteFormatReader: DailyNoteFormatReader | null = null,
```

src/engine/turn/turn-repository.ts appends a constructor parameter after instructions:

```typescript
    // The vault's daily-note format as the turn opened. Null dates no note.
    readonly dailyNoteFormat: DailyNoteFormat | null = null,
```

src/engine/tools/harness-result.ts, TurnState gains:

```typescript
  readonly dailyNoteFormat: DailyNoteFormat | null
```

src/engine/tools/search-tools-service.ts appends one constructor parameter after skillsPathFn:

```typescript
    private nowFn: () => Date = () => new Date(),
```

src/engine/tools/date-tool-service.ts appends one constructor parameter, and resolve changes:

```typescript
    private dailyNoteFinder: DailyNoteFinder | null = null,

  // Synchronous: DailyNoteFinder lists paths and reads no file, so nothing is awaited.
  resolve(call: ToolCall, turn: TurnState): HarnessResult
```

HarnessToolsService.execute passes turn to resolve. EngineFactory (Wiring) builds a DailyNoteFormatReader over app.vault for buildTurnFactory, which now passes undefined for nowMsFn to reach the new last parameter (engine-factory.ts:119-138), and a DailyNoteFinder over it for DateToolService in buildHarnessTools, with this.nowFn to SearchToolsService.
