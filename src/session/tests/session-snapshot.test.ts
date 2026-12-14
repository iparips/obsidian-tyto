import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { PanelEntry } from '../models/panel-state'
import { oneOfEachPanelEntry } from '../../testUtils/panel-entries'
import {
  SESSION_SNAPSHOT_VERSION,
  StoredMessages,
  SessionSnapshot,
} from '../models/session-snapshot'
import { TurnEndingKind } from '../../model'
import { SessionRepository } from '../../engine'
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

  describe('when the panel entries are written and read back', () => {
    it('keeps all twelve kinds when the panel held one of each', () => {
      const entries = oneOfEachPanelEntry()

      expect(roundTripped(sessionHoldingEntries(entries)).entries).toEqual(entries)
    })
  })
})

const sessionHoldingEntries = (entries: PanelEntry[]): SessionSnapshot => ({
  version: SESSION_SNAPSHOT_VERSION,
  targetPath: null,
  messages: [],
  entries,
})
