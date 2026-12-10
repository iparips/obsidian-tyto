import { ChatMessage } from '../providers/models/chat-message'
import { AbridgedHistory } from './abridged-history'
import { SessionHistory } from './session-history'
import { HistoryTurn } from './history-turn'

// Stored characters past which a finished turn is treated as one level older (D4).
export const TURN_SIZE_CAP = 20_000

// What a request sends of the stored history. It cuts only between turns, so
// every request of a turn sends the same earlier turns and shares their prefix.
export class HistoryAbridger {
  // The last turn is the current one: EditEngine opens it before ModelService is first asked.
  static abridge(history: SessionHistory): AbridgedHistory {
    const finished = history.turns.slice(0, -1)
    const stored = [...history.unmarked, ...finished.flatMap((turn) => turn.messages)]
    const earlier = [
      ...history.unmarked,
      ...finished.flatMap(
        (turn, at) => HistoryAbridger.atLevel(turn, finished.length - at).messages,
      ),
    ]
    return new AbridgedHistory(
      earlier,
      history.turns.at(-1)?.messages ?? [],
      HistoryAbridger.differ(earlier, stored),
    )
  }

  // One back is the last finished turn, sent whole less its refusals. A turn
  // past the cap is sent as if one further back.
  private static atLevel(turn: HistoryTurn, turnsBack: number): HistoryTurn {
    const level = turnsBack + (turn.getStoredSize() > TURN_SIZE_CAP ? 1 : 0)
    if (level >= 3) return turn.withOnlyUtteranceAndReply()
    const withoutRefusals = turn.withoutRefusals()
    if (level === 1) return withoutRefusals
    return withoutRefusals.withLongContentClipped()
  }

  // By instance, since every level keeps the message it leaves unchanged.
  private static differ(sent: readonly ChatMessage[], stored: readonly ChatMessage[]): boolean {
    return sent.length !== stored.length || sent.some((message, at) => message !== stored[at])
  }
}
