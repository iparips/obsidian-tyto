import {
  AnswerArrived,
  NoAnswerArrived,
  NoChunkArrived,
  StreamTiming,
} from '../../model/providers/models/stream-timing'
import { ChatStreamListener, StreamChunkKind } from '../../model/providers/types'

// Times one provider call's stream. ModelService holds it rather than the
// provider, so a cancelled call that returns no reply still keeps what it reached.
export class ReplyStopwatch implements ChatStreamListener {
  private sentAtMs = 0
  private firstTokenMs: number | null = null
  private firstAnswerMs: number | null = null
  private lastChunkMs = 0

  constructor(private nowMsFn: () => number) {}

  // Marked per attempt, so a retry's back-off is not counted as waiting on the model.
  markRequestSent(): void {
    this.sentAtMs = this.nowMsFn()
  }

  markChunkArrived(kind: StreamChunkKind): void {
    const atMs = this.nowMsFn() - this.sentAtMs
    this.firstTokenMs ??= atMs
    if (kind === 'answer') this.firstAnswerMs ??= atMs
    this.lastChunkMs = atMs
  }

  getTiming(): StreamTiming {
    if (this.firstTokenMs === null) return new NoChunkArrived()
    if (this.firstAnswerMs === null) return new NoAnswerArrived(this.firstTokenMs, this.lastChunkMs)
    return new AnswerArrived(this.firstTokenMs, this.firstAnswerMs, this.lastChunkMs)
  }
}
