import { TokenUsage } from '../../model/providers/models/token-usage'
import { NoChunkArrived, StreamTiming } from '../../model/providers/models/stream-timing'

// The default matches ProviderCall's, so a call that never streamed reads the same.
export class WrittenCallEnd {
  constructor(
    readonly durationMs: number,
    readonly usage: TokenUsage | null,
    readonly streamTiming: StreamTiming = new NoChunkArrived(),
  ) {}
}
