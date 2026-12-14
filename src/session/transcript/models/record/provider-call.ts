import { TokenUsage } from '../../../../model/providers/models/token-usage'
import { NoChunkArrived, StreamTiming } from '../../../../model/providers/models/stream-timing'

// How long the step's provider call ran, and what it was charged in tokens.
export class ProviderCall {
  constructor(
    readonly durationMs: number,
    readonly usage: TokenUsage | null,
    // Defaulted so a call that never streamed reads as one whose chunks never came.
    readonly streamTiming: StreamTiming = new NoChunkArrived(),
  ) {}

  getFirstAnswerMs(): number | null {
    return this.streamTiming.kind === 'answer' ? this.streamTiming.firstAnswerMs : null
  }

  // Over the time from the first token, thinking included, since completion
  // tokens count the thinking too. Null over a zero interval, which a buffered body gives.
  getOutputTokensPerSecond(): number | null {
    if (this.usage === null || this.streamTiming.kind === 'noChunk') return null
    const intervalMs = this.streamTiming.lastChunkMs - this.streamTiming.firstTokenMs
    if (intervalMs <= 0) return null
    return this.usage.completion / (intervalMs / 1000)
  }
}
