import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FakeAdapter } from '../../testUtils/fake-adapter'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { SessionRecorder } from '../session-recorder'
import { SessionHistory } from '../../model/history/session-history'
import { SessionRepository } from '../../engine/session-repository'
import { SessionFileStore } from '../session-file-store'
import { SESSION_SNAPSHOT_VERSION } from '../models/session-snapshot'

const PLUGIN_FOLDER = '.obsidian/plugins/tyto'
const SESSION_PATH = `${PLUGIN_FOLDER}/session.json`

describe('SessionRecorder', () => {
  let adapter: FakeAdapter
  let recorder: SessionRecorder

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 11, 14, 32))
    adapter = new FakeAdapter()
    const sessions = SessionRepository.restored(
      'Journal/day.md',
      SessionHistory.of([ChatMessage.user('add a heading')], []),
    )
    recorder = new SessionRecorder(
      sessions,
      new SessionFileStore(adapter.asAdapter(), PLUGIN_FOLDER),
    )
  })

  describe('when the history is recorded', () => {
    it('writes the entries beside the history the model reads back', async () => {
      recorder.record([
        { kind: 'user', text: 'add a heading' },
        { kind: 'assistant', text: 'made the edit' },
      ])

      await vi.runAllTimersAsync()

      expect(JSON.parse(adapter.contentsOf(SESSION_PATH) ?? 'null')).toEqual({
        version: SESSION_SNAPSHOT_VERSION,
        targetPath: 'Journal/day.md',
        messages: [{ role: 'user', content: 'add a heading', toolCalls: [], toolCallId: '' }],
        entries: [
          { kind: 'user', text: 'add a heading' },
          { kind: 'assistant', text: 'made the edit' },
        ],
        writtenAt: new Date(2026, 8, 11, 14, 32).getTime(),
      })
    })

    // A restore adds a fresh marker each time, so storing one stacks a second
    // on the next restore. Everything else happened once, and dropping it loses
    // the record of what the session did.
    it('drops the restored marker and keeps what the session said', async () => {
      recorder.record([
        { kind: 'restored', text: 'Session restored.' },
        { kind: 'assistant', text: 'added it' },
      ])

      await vi.runAllTimersAsync()

      expect(JSON.parse(adapter.contentsOf(SESSION_PATH) ?? 'null').entries).toEqual([
        { kind: 'assistant', text: 'added it' },
      ])
    })
  })
})
