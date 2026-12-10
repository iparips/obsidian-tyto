---
created: 2026-12-10
updated: 2026-12-10
---

# read_note: New Interfaces

In build order. The folder is src/engine/tools/note-reading, its tests in a tests folder beside it.

## note-read-outcome.ts (new)

What reading one path of several came to. Three classes in one file, as harness-results.ts holds its four, read by an exhaustive switch on kind.

```typescript
export class NoteRead {
  readonly kind = 'read' as const
  constructor(
    readonly path: string,
    readonly contents: string,
  ) {}
}

// The reason is NoteReader's message, which already names the path.
export class NoteReadFailed {
  readonly kind = 'failed' as const
  constructor(
    readonly path: string,
    readonly reason: string,
  ) {}
}

// Only a read of several skips: one note read alone comes back whole (D8).
export class NoteSkippedForLength {
  readonly kind = 'skippedForLength' as const
  constructor(
    readonly path: string,
    readonly length: number,
  ) {}
}

export type NoteReadOutcome = NoteRead | NoteReadFailed | NoteSkippedForLength
```

## notes-read-report.ts (new)

What the model reads back from read_note, beside SearchReport and TagReport (Search) in spirit. buildNoteText is contentsOrEmptyNote and namedForItsNote moved from HarnessToolsService with their comments, so a one-path read returns today's text byte for byte.

```typescript
export class NotesReadReport {
  // One note's text: its body under a line naming it, or the line saying it is empty.
  static buildNoteText(path: string, contents: string): string

  // The block naming every note not read, then each note read, in the order sent.
  static buildResult(outcomes: readonly NoteReadOutcome[]): string
}
```

## note-read-tool-service.ts (new)

read_note, for one path or several. readOne and readContents are today's readNote and readContents, moved with their comments.

```typescript
// The span grep's cap, so one call reads everything a span grep can return.
export const MAX_PATHS_PER_READ = 30
// Over this, a note in a read of several is skipped and named (D8).
export const MAX_BATCHED_NOTE_LENGTH = 20_000

export class NoteReadToolService {
  constructor(
    private noteReader: NoteReader,
    private targetNoteWriter: TargetNoteWriter | null,
  ) {}

  async readNotes(call: ToolCall, turn: TurnState): Promise<HarnessResult>
}
```

## harness-results.ts (existing, TextResult changes)

A parameter appended after publishStepSummary, defaulted, and one factory added.

```typescript
export class TextResult {
  constructor(
    readonly result: string,
    readonly publishStepSummary?: ProgressLine,
    // A read of several notes says it read each, as one read per note did.
    readonly publishFurtherProgressLines: readonly ProgressLine[] = [],
  ) {}

  // The first line is the summary, so a dispatcher reading only that still shows one.
  static publishingEach(result: string, progressLines: readonly ProgressLine[]): TextResult
}
```

## tool-dispatcher.ts (existing, a method added)

Called in callHarnessTool on the line after publishStepSummary. It narrows on HarnessResultKind.Text, the only kind carrying further lines.

```typescript
private publishFurtherProgressLines(harnessResult: HarnessResult): void
```

## harness-tools-service.ts (existing, readNote moves out)

readNote, readContents, contentsOrEmptyNote and namedForItsNote leave. execute routes read_note to the field below, and its other lines stay as they are.

```typescript
// Built from two constructor arguments, so none of the 19 construction sites changes.
private readonly noteReadToolService: NoteReadToolService
```

It is assigned in the constructor body, from the constructor's own noteReader and targetNoteWriter parameters, never as a field initialiser. bun build, which bundles the plugin, emits field initialisers before parameter properties are assigned, so an initialiser reading this.noteReader gets undefined in the shipped plugin while tsc and vitest stay green.

## tool-schemas.ts (existing, the read_note entry)

The entry in [2-read-note.md](2-read-note.md) replaces the one at tool-schemas.ts:186-197. GUARDED_TOOLS and SEARCH_TOOLS keep READ_NOTE, so the skill gate and the search setting hold as today.
