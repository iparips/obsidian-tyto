import { ChatMessage } from '../providers/models/chat-message'
import { TurnEndingKind } from '../../engine/turn/ending/turn-ending-kind'

// One turn as stored: the user's utterance and everything the harness did for
// it. Here rather than in session, since both the store and what a request
// sends read it.
export class HistoryTurn {
  private constructor(
    // The utterance first.
    readonly messages: readonly ChatMessage[],
    // Null while the turn runs, and for one saved before it ended.
    readonly ending: TurnEndingKind | null,
  ) {}

  static of(messages: readonly ChatMessage[], ending: TurnEndingKind | null): HistoryTurn {
    return new HistoryTurn(messages, ending)
  }

  withMessage(message: ChatMessage): HistoryTurn {
    return new HistoryTurn([...this.messages, message], this.ending)
  }

  withEnding(ending: TurnEndingKind): HistoryTurn {
    return new HistoryTurn(this.messages, ending)
  }

  // A refused call and its refusal go together, so no call id goes unanswered.
  withoutRefusals(): HistoryTurn {
    const refusedIds = new Set(
      this.messages.filter((message) => message.isRefusal()).map((message) => message.toolCallId),
    )
    if (refusedIds.size === 0) return this
    const messages = this.messages
      .filter((message) => !message.isRefusal())
      .flatMap((message) => HistoryTurn.withoutCalls(message, refusedIds))
    return new HistoryTurn(messages, this.ending)
  }

  // A batch emptied of its calls keeps its words as a plain reply, or goes whole.
  private static withoutCalls(message: ChatMessage, ids: ReadonlySet<string>): ChatMessage[] {
    if (!message.toolCalls.some((call) => ids.has(call.id))) return [message]
    const kept = message.toolCalls.filter((call) => !ids.has(call.id))
    if (kept.length > 0) return [ChatMessage.modelToolCalls(kept, message.content)]
    return message.content === '' ? [] : [ChatMessage.model(message.content)]
  }

  // Characters as stored: every message's text and every call's arguments as JSON.
  getStoredSize(): number {
    return this.messages.reduce((sum, message) => sum + HistoryTurn.getSizeOf(message), 0)
  }

  private static getSizeOf(message: ChatMessage): number {
    const args = message.toolCalls.map((call) => JSON.stringify(call.args).length)
    return args.reduce((sum, length) => sum + length, message.content.length)
  }
}
