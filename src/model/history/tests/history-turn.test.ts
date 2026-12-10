import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../providers/models/chat-message'
import { ToolCall } from '../../providers/models/tool-call'
import { HistoryTurn } from '../history-turn'
import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'

const GREP = new ToolCall('c1', 'grep_notes', { pattern: 'swim' })
const GLOB = new ToolCall('c2', 'glob_notes', { pattern: '**/*.md' })
const UTTERANCE = ChatMessage.user('what was hard')

describe('HistoryTurn', () => {
  describe('withoutRefusals', () => {
    it('returns every message as the same instance when nothing was refused', () => {
      const messages = [
        UTTERANCE,
        ChatMessage.modelToolCalls([GREP]),
        ChatMessage.toolCallResult('c1', 'found'),
      ]

      const sent = HistoryTurn.of(messages, TurnEndingKind.Replied).withoutRefusals().messages

      expect(sent.every((message, at) => message === messages[at])).toBe(true)
    })

    it('drops a refused call and its refusal, keeping the accepted call beside it', () => {
      const turn = HistoryTurn.of(
        [
          UTTERANCE,
          ChatMessage.modelToolCalls([GREP, GLOB], 'looking'),
          ChatMessage.toolCallResult('c1', 'found'),
          ChatMessage.toolCallRefusal('c2', 'load the skill'),
        ],
        TurnEndingKind.Replied,
      )

      expect(turn.withoutRefusals()).toEqual(
        HistoryTurn.of(
          [
            UTTERANCE,
            ChatMessage.modelToolCalls([GREP], 'looking'),
            ChatMessage.toolCallResult('c1', 'found'),
          ],
          TurnEndingKind.Replied,
        ),
      )
    })

    it('drops a batch whose only call was refused when it carried no words', () => {
      const turn = HistoryTurn.of(
        [UTTERANCE, ChatMessage.modelToolCalls([GLOB]), ChatMessage.toolCallRefusal('c2', 'no')],
        null,
      )

      expect(turn.withoutRefusals().messages).toEqual([UTTERANCE])
    })

    it('keeps the words of a batch whose only call was refused as a model message', () => {
      const turn = HistoryTurn.of(
        [
          UTTERANCE,
          ChatMessage.modelToolCalls([GLOB], 'checking the folder'),
          ChatMessage.toolCallRefusal('c2', 'no'),
        ],
        null,
      )

      expect(turn.withoutRefusals().messages).toEqual([
        UTTERANCE,
        ChatMessage.model('checking the folder'),
      ])
    })
  })
})
