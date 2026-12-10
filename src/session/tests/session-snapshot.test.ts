import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ToolCall } from '../../model/providers/models/tool-call'
import { PanelEntry } from '../models/panel-state'
import {
  SESSION_SNAPSHOT_VERSION,
  StoredMessage,
  StoredMessages,
  SessionSnapshot,
} from '../models/session-snapshot'
import { HistoryTurn } from '../../model/history/history-turn'
import { SessionHistory } from '../../model/history/session-history'
import { TurnEndingKind } from '../../model/history/turn-ending-kind'
import { SessionRepository } from '../../engine/session-repository'
import { SessionSnapshotFactory } from '../session-snapshot-factory'

// Through JSON, because the record's only job is surviving a file boundary: a
// field the writer sets and the reader ignores is invisible until then.
const roundTripped = (session: SessionSnapshot): SessionSnapshot =>
  JSON.parse(JSON.stringify(session)) as SessionSnapshot

describe('SessionSnapshot', () => {
  describe('when a session is written and read back', () => {
    it('keeps every field when the session is bound', () => {
      const session: SessionSnapshot = {
        version: SESSION_SNAPSHOT_VERSION,
        targetPath: 'Journal/day.md',
        messages: [StoredMessages.of(ChatMessage.user('add a heading'))],
        entries: [{ kind: 'user', text: 'add a heading' }],
      }

      expect(roundTripped(session)).toEqual({
        version: SESSION_SNAPSHOT_VERSION,
        targetPath: 'Journal/day.md',
        messages: [{ role: 'user', content: 'add a heading', toolCalls: [], toolCallId: '' }],
        entries: [{ kind: 'user', text: 'add a heading' }],
      })
    })

    it('keeps the null target when the session is unbound', () => {
      const session: SessionSnapshot = {
        version: SESSION_SNAPSHOT_VERSION,
        targetPath: null,
        messages: [],
        entries: [],
      }

      expect(roundTripped(session).targetPath).toBeNull()
    })
  })

  describe('when a message is mapped', () => {
    it('keeps the tool calls when the model asked for some', () => {
      const call = new ToolCall('call-1', 'read_note', { path: 'day.md' })

      expect(StoredMessages.of(ChatMessage.modelToolCalls([call]))).toEqual({
        role: 'assistant',
        content: '',
        toolCalls: [{ id: 'call-1', name: 'read_note', args: { path: 'day.md' } }],
        toolCallId: '',
      })
    })

    it('keeps the call id when the message is a tool result', () => {
      expect(StoredMessages.of(ChatMessage.toolCallResult('call-1', 'the note'))).toEqual({
        role: 'tool',
        content: 'the note',
        toolCalls: [],
        toolCallId: 'call-1',
      })
    })
  })

  describe('when a refusal is mapped', () => {
    it('writes refused true', () => {
      expect(StoredMessages.of(ChatMessage.toolCallRefusal('call-1', 'load the skill'))).toEqual({
        role: 'tool',
        content: 'load the skill',
        toolCalls: [],
        toolCallId: 'call-1',
        refused: true,
      })
    })

    it('reads a refusal back as a refusal', () => {
      const stored = StoredMessages.of(ChatMessage.toolCallRefusal('call-1', 'load the skill'))

      expect(StoredMessages.toMessage(stored)).toEqual(
        ChatMessage.toolCallRefusal('call-1', 'load the skill'),
      )
    })

    it('ignores refused on anything but a tool result', () => {
      const stored = { ...StoredMessages.of(ChatMessage.model('done')), refused: true }

      expect(StoredMessages.toMessage(stored)).toEqual(ChatMessage.model('done'))
    })
  })

  describe('when a history is written', () => {
    it('writes every message unmarked when it holds no turns, as an older plugin would', () => {
      const history = SessionHistory.of([ChatMessage.user('add'), ChatMessage.model('done')], [])

      expect(StoredMessages.ofHistory(history)).toEqual([USER_ADD, MODEL_DONE])
    })

    it('marks only the first message of an ended turn, with its start and ending', () => {
      const history = SessionHistory.of(
        [],
        [
          HistoryTurn.of(
            [ChatMessage.user('add'), ChatMessage.model('done')],
            TurnEndingKind.Exhausted,
          ),
        ],
      )

      expect(StoredMessages.ofHistory(history)).toEqual([
        { ...USER_ADD, startsTurn: true, turnEnding: 'exhausted' },
        MODEL_DONE,
      ])
    })

    it('marks the start of a turn still running with no ending', () => {
      const history = SessionHistory.of([], [HistoryTurn.of([ChatMessage.user('add')], null)])

      expect(StoredMessages.ofHistory(history)).toEqual([{ ...USER_ADD, startsTurn: true }])
    })

    it('writes an unmarked prefix ahead of the marked turns', () => {
      const history = SessionHistory.of(
        [ChatMessage.model('done')],
        [
          HistoryTurn.of([ChatMessage.user('add')], TurnEndingKind.Replied),
          HistoryTurn.of([ChatMessage.user('add')], null),
        ],
      )

      expect(StoredMessages.ofHistory(history)).toEqual([
        MODEL_DONE,
        { ...USER_ADD, startsTurn: true, turnEnding: 'replied' },
        { ...USER_ADD, startsTurn: true },
      ])
    })
  })

  describe('when a history is read back', () => {
    it('reads a record written before the marks as one unmarked prefix', () => {
      expect(StoredMessages.toHistory([USER_ADD, MODEL_DONE])).toEqual(
        SessionHistory.of([ChatMessage.user('add'), ChatMessage.model('done')], []),
      )
    })

    it('reads each marked turn with its messages and ending', () => {
      const stored: StoredMessage[] = [
        MODEL_DONE,
        { ...USER_ADD, startsTurn: true, turnEnding: 'stuck' },
        MODEL_DONE,
        { ...USER_ADD, startsTurn: true },
      ]

      expect(StoredMessages.toHistory(stored)).toEqual(
        SessionHistory.of(
          [ChatMessage.model('done')],
          [
            HistoryTurn.of(
              [ChatMessage.user('add'), ChatMessage.model('done')],
              TurnEndingKind.Stuck,
            ),
            HistoryTurn.of([ChatMessage.user('add')], null),
          ],
        ),
      )
    })

    it('drops an ending naming no kind', () => {
      const stored = [{ ...USER_ADD, startsTurn: true, turnEnding: 'vanished' }]

      expect(StoredMessages.toHistory(stored).turns[0].ending).toBeNull()
    })

    it('opens no turn on startsTurn marking a message that is not the user', () => {
      const stored = [{ ...MODEL_DONE, startsTurn: true }]

      expect(StoredMessages.toHistory(stored)).toEqual(
        SessionHistory.of([ChatMessage.model('done')], []),
      )
    })
  })

  describe('when the factory writes a session and a restore reads it back', () => {
    it('keeps every message, turn and ending', () => {
      const sessions = new SessionRepository(null)
      sessions.startTurn('add')
      sessions.appendChatMessage(ChatMessage.model('done'))
      sessions.recordTurnEnding(TurnEndingKind.Replied)
      sessions.startTurn('add')
      sessions.recordTurnEnding(TurnEndingKind.Exhausted)

      const record = roundTripped(SessionSnapshotFactory.of(sessions, []))
      const restored = SessionRepository.restored(null, StoredMessages.toHistory(record.messages))

      expect(restored.sessionHistory()).toEqual(sessions.sessionHistory())
    })
  })

  describe('when a message is rebuilt', () => {
    it('rebuilds a tool result through toolCallResult when the role is tool', () => {
      const stored = StoredMessages.of(ChatMessage.toolCallResult('call-1', 'the note'))

      const message = StoredMessages.toMessage(roundTripped(sessionHolding(stored)).messages[0])

      expect(message.isToolResult()).toBe(true)
      expect(message.toolCallId).toBe('call-1')
    })

    it('rebuilds the tool calls when the role is assistant and calls were made', () => {
      const call = new ToolCall('call-1', 'read_note', { path: 'day.md' })
      const stored = StoredMessages.of(ChatMessage.modelToolCalls([call]))

      const message = StoredMessages.toMessage(roundTripped(sessionHolding(stored)).messages[0])

      expect(message.hasToolCalls()).toBe(true)
      expect(message.toolCalls).toEqual([new ToolCall('call-1', 'read_note', { path: 'day.md' })])
    })

    it('reads the content back when the model spoke beside its tool calls', () => {
      const call = new ToolCall('call-1', 'read_note', { path: 'day.md' })
      const stored = StoredMessages.of(ChatMessage.modelToolCalls([call], 'Reading the note.'))

      const message = StoredMessages.toMessage(roundTripped(sessionHolding(stored)).messages[0])

      expect(message.content).toBe('Reading the note.')
    })

    // What pins SESSION_SNAPSHOT_VERSION in place: a record written before the
    // model's words were kept carries an empty content, which is today's shape.
    it('reads back with an empty content when the record was written without one', () => {
      const stored = {
        role: 'assistant' as const,
        content: '',
        toolCalls: [{ id: 'call-1', name: 'read_note', args: { path: 'day.md' } }],
        toolCallId: '',
      }

      const message = StoredMessages.toMessage(roundTripped(sessionHolding(stored)).messages[0])

      expect(message.content).toBe('')
    })

    it('rebuilds a plain reply when the role is assistant and no calls were made', () => {
      const message = StoredMessages.toMessage(StoredMessages.of(ChatMessage.model('done')))

      expect(message.hasToolCalls()).toBe(false)
      expect(message.content).toBe('done')
    })

    it('rebuilds an instruction when the role is user', () => {
      const message = StoredMessages.toMessage(StoredMessages.of(ChatMessage.user('add one')))

      expect(message.isUser()).toBe(true)
    })

    it('rebuilds a system message when the role is system', () => {
      const message = StoredMessages.toMessage(StoredMessages.of(ChatMessage.system('rules')))

      expect(message.isSystem()).toBe(true)
    })
  })

  describe('when the panel entries are written and read back', () => {
    it('keeps all twelve kinds when the panel held one of each', () => {
      const entries: PanelEntry[] = [
        { kind: 'user', text: 'add a heading' },
        { kind: 'assistant', text: 'added it' },
        { kind: 'error', step: 'chat', text: 'the provider failed' },
        { kind: 'instructions', text: 'loaded the journal skill' },
        { kind: 'warning', text: 'the note moved' },
        {
          kind: 'progress',
          lines: [
            {
              label: 'read_note',
              detail: 'day.md',
              refused: false,
              note: null,
              wroteDirect: false,
            },
          ],
        },
        { kind: 'answer', text: 'three notes', sources: ['day.md'] },
        { kind: 'cancelled', text: 'Stopped. Nothing was changed.' },
        { kind: 'choice', candidates: ['a.md', 'b.md'], pending: true, text: 'which note' },
        { kind: 'question', pending: true, suggestions: ['yes'], text: 'go ahead?' },
        { kind: 'restored', text: 'Session restored.' },
      ]

      expect(roundTripped(sessionHoldingEntries(entries)).entries).toEqual(entries)
    })
  })
})

const sessionHolding = (message: ReturnType<typeof StoredMessages.of>): SessionSnapshot => ({
  version: SESSION_SNAPSHOT_VERSION,
  targetPath: null,
  messages: [message],
  entries: [],
})

const sessionHoldingEntries = (entries: PanelEntry[]): SessionSnapshot => ({
  version: SESSION_SNAPSHOT_VERSION,
  targetPath: null,
  messages: [],
  entries,
})

const USER_ADD: StoredMessage = { role: 'user', content: 'add', toolCalls: [], toolCallId: '' }
const MODEL_DONE: StoredMessage = {
  role: 'assistant',
  content: 'done',
  toolCalls: [],
  toolCallId: '',
}
