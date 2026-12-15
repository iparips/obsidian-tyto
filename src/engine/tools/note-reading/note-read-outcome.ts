/* eslint-disable max-classes-per-file -- NoteReadOutcome's three states */
// What reading one path of several came to.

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
/* eslint-enable max-classes-per-file -- the union ends with the file */
