import { ChatMessage } from '../../model/providers/models/chat-message'
import { TokenUsage } from '../../model/providers/models/token-usage'
import { StreamTiming } from '../../model/providers/models/stream-timing'
import { TurnBudget } from '../../model/turn-budget'
import { TurnEndingKind } from '../../model/history/turn-ending-kind'
import { PartName, TranscriptWriter } from '../../engine/transcript-writing/transcript-writer'
import { StepCharge } from '../../engine/transcript-writing/step-charge'
import { WrittenCall } from './written-call'
import { WrittenCallEnd } from './written-call-end'
import { WrittenEnding } from './written-ending'

// Records each write as it arrived, so an engine test reads back what the engine
// wrote rather than what session derives from it.
export class FakeTranscriptWriter implements TranscriptWriter {
  readonly calls: WrittenCall[] = []
  readonly callsEnded: WrittenCallEnd[] = []
  readonly charges: StepCharge[] = []
  readonly endings: WrittenEnding[] = []

  recordCall(
    parts: ReadonlyMap<PartName, string>,
    historyLength: number,
    budget: TurnBudget | null,
    earlierTurnsSent: readonly ChatMessage[] | null,
  ): void {
    this.calls.push(new WrittenCall(parts, historyLength, budget, earlierTurnsSent))
  }

  recordCallEnded(durationMs: number, usage: TokenUsage | null, streamTiming: StreamTiming): void {
    this.callsEnded.push(new WrittenCallEnd(durationMs, usage, streamTiming))
  }

  recordCharge(charge: StepCharge): void {
    this.charges.push(charge)
  }

  recordEnding(kind: TurnEndingKind, historyLength: number): void {
    this.endings.push(new WrittenEnding(kind, historyLength, this.calls.length))
  }
}
