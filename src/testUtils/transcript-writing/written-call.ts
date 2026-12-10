import { ChatMessage } from '../../model/providers/models/chat-message'
import { TurnBudget } from '../../model/turn-budget'
import { PartName } from '../../engine/transcript-writing/transcript-writer'

export class WrittenCall {
  constructor(
    readonly parts: ReadonlyMap<PartName, string>,
    readonly historyLength: number,
    readonly budget: TurnBudget | null,
    readonly earlierTurnsSent: readonly ChatMessage[] | null,
  ) {}
}
