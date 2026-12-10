import { ChatMessage } from '../../model/providers/models/chat-message'
import { TokenUsage } from '../../model/providers/models/token-usage'
import { StreamTiming } from '../../model/providers/models/stream-timing'
import { TurnBudget } from '../../model/turn-budget'
import { TurnEndingKind } from '../../model/history/turn-ending-kind'
import { StepCharge } from './step-charge'

// One of the four things a model call is made of. The history is not one: it is
// already in SessionRepository, and a step cites the slice it was sent.
export type PartName = 'systemPrompt' | 'dateMessage' | 'sessionTarget'

// Declared here so the turn names no session class: the transcript is session
// state, and session implements this.
export interface TranscriptWriter {
  recordCall(
    parts: ReadonlyMap<PartName, string>,
    historyLength: number,
    budget: TurnBudget | null,
    earlierTurnsSent: readonly ChatMessage[] | null,
  ): void
  recordCallEnded(durationMs: number, usage: TokenUsage | null, streamTiming: StreamTiming): void
  recordCharge(charge: StepCharge): void
  recordEnding(kind: TurnEndingKind, historyLength: number): void
}
