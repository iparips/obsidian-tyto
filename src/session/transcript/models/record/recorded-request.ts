import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { TurnBudget } from '../../../../model'
import { TranscriptPart } from './transcript-part'

// What the step's request sent beside the history, fixed once the step opens.
export class RecordedRequest {
  constructor(
    readonly parts: readonly TranscriptPart[],
    // What the step's request told the model of its allowance. A value rather
    // than a versioned part, since the count changes every step.
    readonly budget: TurnBudget | null = null,
    // What this request sent before the current turn. Null where it sent them as stored.
    readonly earlierTurnsSent: readonly ChatMessage[] | null = null,
  ) {}
}
