import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { StreamTiming } from '../../model/providers/models/stream-timing'
import { ChatProvider, ToolChoice, ToolSchema } from '../../model'
import { Outcome } from '../../shared/models/outcome'
import { TranscriptWriter } from '../transcript-writing/transcript-writer'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { ReplyStopwatch } from './reply-stopwatch'

// One provider call, timed and announced. Session-scoped: it holds the provider
// and the clock, and each turn's ModelService calls through it.
export class ModelCaller {
  constructor(
    private modelProvider: ChatProvider,
    private turnProgressPublisher: TurnProgressPublisher,
    private transcriptRepository: TranscriptWriter,
    // Milliseconds from an arbitrary origin, read either side of complete.
    private nowMsFn: () => number = () => performance.now(),
  ) {}

  async call(
    messages: ChatMessage[],
    tools: ToolSchema[],
    signal: AbortSignal,
    toolChoice: ToolChoice,
  ): Promise<Outcome<ChatTurn>> {
    this.turnProgressPublisher.publishModelCallStarted()
    const startedAtMs = this.nowMsFn()
    const stopwatch = new ReplyStopwatch(this.nowMsFn)
    const answer = await this.modelProvider.complete(messages, tools, signal, stopwatch, toolChoice)
    const durationMs = this.nowMsFn() - startedAtMs
    this.recordCallEnded(durationMs, answer, stopwatch.getTiming())
    this.turnProgressPublisher.publishModelCallEnded(durationMs)
    return answer
  }

  // Usage only on a reply: a failed or cancelled call returns nothing to read it from.
  private recordCallEnded(
    durationMs: number,
    answer: Outcome<ChatTurn>,
    streamTiming: StreamTiming,
  ): void {
    this.transcriptRepository.recordCallEnded(
      durationMs,
      answer.succeeded() ? answer.value.usage : null,
      streamTiming,
    )
  }
}
