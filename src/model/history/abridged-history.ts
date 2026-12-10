import { ChatMessage } from '../providers/models/chat-message'

// What one request sends of the session: the earlier turns as abridged, then
// the current turn whole.
export class AbridgedHistory {
  constructor(
    // The unmarked prefix whole, then each finished turn at its level.
    readonly earlierTurns: readonly ChatMessage[],
    readonly currentTurn: readonly ChatMessage[],
    readonly cutsAnything: boolean,
  ) {}

  getMessages(): ChatMessage[] {
    return [...this.earlierTurns, ...this.currentTurn]
  }

  // Null where nothing was cut, so the transcript writes no second copy of the stored history.
  getEarlierTurnsIfCut(): readonly ChatMessage[] | null {
    return this.cutsAnything ? this.earlierTurns : null
  }
}
