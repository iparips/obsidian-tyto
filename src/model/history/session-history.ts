import { ChatMessage } from '../providers/models/chat-message'
import { HistoryTurn } from './history-turn'

// A session's conversation as turns, ahead of which sit any messages restored
// from a record saved before turns were marked.
export class SessionHistory {
  private constructor(
    // Restored from a record written before turns were marked.
    readonly unmarked: readonly ChatMessage[],
    readonly turns: readonly HistoryTurn[],
  ) {}

  static of(unmarked: readonly ChatMessage[], turns: readonly HistoryTurn[]): SessionHistory {
    return new SessionHistory(unmarked, turns)
  }

  getMessages(): ChatMessage[] {
    return [...this.unmarked, ...this.turns.flatMap((turn) => turn.messages)]
  }
}
