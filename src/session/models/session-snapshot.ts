import { ChatMessage, ChatRole } from '../../model/providers/models/chat-message'
import { ToolCall } from '../../model/providers/models/tool-call'
import { PanelItem } from './panel-state'
import { HistoryTurn } from '../../model/history/history-turn'
import { SessionHistory } from '../../model/history/session-history'
import { TurnEndingKind } from '../../engine/turn/ending/turn-ending-kind'

// Bumped when a field changes meaning. A record from another version is
// discarded rather than migrated (FR9).
// 2: entries nest inside a turn rather than sitting flat beside one, so a
// record written by the flat shape is discarded (D6).
// 3: the retargeted entry kind is gone, so a record holding one is discarded.
// 4: a progress line carries the note it acted on and whether the write went
// straight to the file, so a line written without them is discarded.
export const SESSION_SNAPSHOT_VERSION = 4

// Plain data, because it crosses a file boundary: a class with methods would
// need reviving, and every field here is already a string or a list of them.
export interface SessionSnapshot {
  version: number
  // Null for an unbound session, which is a session that can still search.
  targetPath: string | null
  messages: StoredMessage[]
  entries: PanelItem[]
  // Epoch milliseconds, written when the turn that produced this record ended,
  // so a restore can say how old the conversation it brought back is. Optional
  // because a record written before this field existed has none, which costs a
  // stamp rather than the session: adding a field changes no existing field's
  // meaning, so the version does not move.
  writtenAt?: number
}

// ChatMessage has six factories and five fields, and the record holds all
// five. The marks are optional and written only when set, so an older plugin
// reads a newer record and a record it wrote reads back with none, sent whole.
export interface StoredMessage {
  role: ChatRole
  content: string
  toolCalls: { id: string; name: string; args: Record<string, unknown> }[]
  toolCallId: string
  refused?: boolean
  // On a turn's utterance: the turn opens here, and once it ends, how.
  startsTurn?: boolean
  turnEnding?: string
}

// The two mappings ChatMessage needs, kept together so a field added to one is
// read back by the other.
export class StoredMessages {
  static of(message: ChatMessage): StoredMessage {
    return {
      role: message.apiRole(),
      content: message.content,
      toolCalls: message.toolCalls.map((call) => ({
        id: call.id,
        name: call.name,
        args: call.args,
      })),
      toolCallId: message.toolCallId,
      ...(message.isRefusal() && { refused: true }),
    }
  }

  static ofHistory(history: SessionHistory): StoredMessage[] {
    return [
      ...history.unmarked.map((message) => StoredMessages.of(message)),
      ...history.turns.flatMap((turn) => StoredMessages.ofTurn(turn)),
    ]
  }

  private static ofTurn(turn: HistoryTurn): StoredMessage[] {
    const [utterance, ...rest] = turn.messages.map((message) => StoredMessages.of(message))
    const ending = turn.ending === null ? {} : { turnEnding: turn.ending }
    return [{ ...utterance, startsTurn: true, ...ending }, ...rest]
  }

  // A mark on a message that cannot carry it is ignored rather than trusted.
  static toHistory(stored: readonly StoredMessage[]): SessionHistory {
    const starts = stored.flatMap((message, at) => (StoredMessages.opensTurn(message) ? [at] : []))
    const unmarked = stored.slice(0, starts[0] ?? stored.length)
    const turns = starts.map((start, at) => stored.slice(start, starts[at + 1] ?? stored.length))
    return SessionHistory.of(
      unmarked.map((message) => StoredMessages.toMessage(message)),
      turns.map((turn) => StoredMessages.toTurn(turn)),
    )
  }

  private static opensTurn(stored: StoredMessage): boolean {
    return stored.startsTurn === true && stored.role === 'user'
  }

  private static toTurn(stored: readonly StoredMessage[]): HistoryTurn {
    const ending = Object.values<string>(TurnEndingKind).includes(stored[0].turnEnding ?? '')
      ? (stored[0].turnEnding as TurnEndingKind)
      : null
    return HistoryTurn.of(
      stored.map((message) => StoredMessages.toMessage(message)),
      ending,
    )
  }

  // Read back through the factories, picking one off the role: the constructor
  // is private and must stay so.
  static toMessage(stored: StoredMessage): ChatMessage {
    if (stored.role === 'tool') return StoredMessages.toolResult(stored)
    if (stored.role === 'assistant') return StoredMessages.assistant(stored)
    if (stored.role === 'system') return ChatMessage.system(stored.content)
    return ChatMessage.user(stored.content)
  }

  private static toolResult(stored: StoredMessage): ChatMessage {
    if (stored.refused === true)
      return ChatMessage.toolCallRefusal(stored.toolCallId, stored.content)
    return ChatMessage.toolCallResult(stored.toolCallId, stored.content)
  }

  private static assistant(stored: StoredMessage): ChatMessage {
    if (stored.toolCalls.length === 0) return ChatMessage.model(stored.content)
    return ChatMessage.modelToolCalls(
      stored.toolCalls.map((call) => new ToolCall(call.id, call.name, call.args)),
      stored.content,
    )
  }
}
