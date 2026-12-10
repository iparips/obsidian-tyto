import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../providers/models/chat-message'
import { ToolCall } from '../../providers/models/tool-call'
import { HistoryTurn } from '../history-turn'
import { SessionHistory } from '../session-history'

describe('SessionHistory', () => {
  describe('getMessages', () => {
    it('flattens the prefix and every turn into stored order', () => {
      const history = SessionHistory.of(
        [ChatMessage.user('restored')],
        [
          HistoryTurn.of([ChatMessage.user('add'), ChatMessage.model('done')], null),
          HistoryTurn.of([ChatMessage.user('again')], null),
        ],
      )

      expect(history.getMessages()).toEqual([
        ChatMessage.user('restored'),
        ChatMessage.user('add'),
        ChatMessage.model('done'),
        ChatMessage.user('again'),
      ])
    })
  })
})

describe('HistoryTurn', () => {
  describe('getStoredSize', () => {
    it('counts every content and every call argument as JSON', () => {
      const turn = HistoryTurn.of(
        [
          ChatMessage.user('add'),
          ChatMessage.modelToolCalls([new ToolCall('c1', 'read_note', { path: 'a.md' })], 'ok'),
        ],
        null,
      )

      expect(turn.getStoredSize()).toBe('add'.length + 'ok'.length + '{"path":"a.md"}'.length)
    })
  })
})
