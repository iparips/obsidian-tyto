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

  // Characters as stored: every message's text and every call's arguments as JSON.
  getStoredSize(): number {
    return this.messages.reduce((sum, message) => sum + HistoryTurn.getSizeOf(message), 0)
  }

  private static getSizeOf(message: ChatMessage): number {
    const args = message.toolCalls.map((call) => JSON.stringify(call.args).length)
    return args.reduce((sum, length) => sum + length, message.content.length)
  }
}
