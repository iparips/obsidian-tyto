/* eslint-disable max-classes-per-file -- A union and its states read together */
// When a streamed reply's chunks arrived, in ms from the request being sent.
export type StreamTiming = NoChunkArrived | NoAnswerArrived | AnswerArrived

export class NoChunkArrived {
  readonly kind = 'noChunk'
}

// Chunks arrived but none carried text or a tool call: thinking, then a cancel.
export class NoAnswerArrived {
  readonly kind = 'noAnswer'
  constructor(
    readonly firstTokenMs: number,
    readonly lastChunkMs: number,
  ) {}
}

export class AnswerArrived {
  readonly kind = 'answer'
  constructor(
    readonly firstTokenMs: number,
    readonly firstAnswerMs: number,
    readonly lastChunkMs: number,
  ) {}
}
/* eslint-enable max-classes-per-file -- the union ends with the file */
