import { TFile } from 'obsidian'
import { ChatMessage } from '../model/providers/types'
import { HistoryTurn } from '../model/history/history-turn'
import { SessionHistory } from '../model/history/session-history'
import { TurnEndingKind } from '../engine/turn/ending/turn-ending-kind'

// The state one session carries across its turns. Queried and updated only
// through here, so no tool moves the target note in passing.
export class SessionRepository {
  private targetPath: string | null
  // Restored from a record saved before turns were marked, so ahead of every turn.
  private readonly unmarked: ChatMessage[] = []
  // Only startTurn opens one; every other message joins the last.
  private readonly turns: HistoryTurn[] = []

  constructor(originalNote: TFile | null) {
    this.targetPath = originalNote?.path ?? null
  }

  // From a stored path rather than a TFile, since the note a restored session
  // was on may no longer be open or may no longer exist (FR7).
  static restored(targetPath: string | null, history: SessionHistory): SessionRepository {
    const sessions = new SessionRepository(null)
    sessions.targetPath = targetPath
    sessions.unmarked.push(...history.unmarked)
    sessions.turns.push(...history.turns)
    return sessions
  }

  // Null until the user opens a note, which is what an unbound session is.
  targetNote(): string | null {
    return this.targetPath
  }

  isBound(): boolean {
    return this.targetPath !== null
  }

  // Null when nothing markdown is open, which is an unbound session. Every
  // caller can produce one: the workspace at assemble time, and a file-open
  // carrying a canvas or an empty tab.
  bindTo(path: string | null): void {
    this.targetPath = path
  }

  chatHistory(): readonly ChatMessage[] {
    return this.sessionHistory().getMessages()
  }

  sessionHistory(): SessionHistory {
    return SessionHistory.of([...this.unmarked], [...this.turns])
  }

  // Counted from the history rather than held as a field, so a restored session
  // numbers its turns the same way a live one does. A correction appended
  // mid-turn opens no turn, so it does not count; in the unmarked prefix turns
  // cannot be told apart, so each user message there counts as one.
  //
  // At least one, so the number always names a turn. The engine opens the turn
  // before it builds the runner, so a live turn counts itself; a reader that
  // asks before any utterance is asking about the turn about to run, and zero
  // would name no turn at all.
  currentTurnNumber(): number {
    const unmarkedTurns = this.unmarked.filter((message) => message.isUser()).length
    return Math.max(unmarkedTurns + this.turns.length, 1)
  }

  startTurn(utterance: string): void {
    this.turns.push(HistoryTurn.of([ChatMessage.user(utterance)], null))
  }

  appendChatMessage(message: ChatMessage): void {
    const last = this.turns.at(-1)
    if (!last) return void this.unmarked.push(message)
    this.turns[this.turns.length - 1] = last.withMessage(message)
  }

  // On the last turn, once: the first ending recorded is how it ended.
  recordTurnEnding(kind: TurnEndingKind): void {
    const last = this.turns.at(-1)
    if (!last || last.ending !== null) return
    this.turns[this.turns.length - 1] = last.withEnding(kind)
  }
}
