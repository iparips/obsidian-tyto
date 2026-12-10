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

  describe('withLongContentClipped', () => {
    const clipped = (message: ChatMessage) =>
      HistoryTurn.of([UTTERANCE, message], null).withLongContentClipped().messages[1]

    it('clips a long tool result', () => {
      const result = ChatMessage.toolCallResult('c1', 'x'.repeat(600))

      expect(clipped(result)).toEqual(
        ChatMessage.toolCallResult('c1', `${'x'.repeat(500)}\n[clipped: 100 more characters]`),
      )
    })

    it('replaces a long string argument with its length, keeping the rest of the call', () => {
      const write = new ToolCall('c3', 'write_note', {
        content: 'y'.repeat(400),
        applicable_skills: [],
      })

      expect(clipped(ChatMessage.modelToolCalls([write], 'writing'))).toEqual(
        ChatMessage.modelToolCalls(
          [
            new ToolCall('c3', 'write_note', {
              content: '[400 characters, not resent]',
              applicable_skills: [],
            }),
          ],
          'writing',
        ),
      )
    })

    it('keeps a call with no long string argument as the same instance', () => {
      const answer = ChatMessage.modelToolCalls([
        new ToolCall('c4', 'answer_from_search', { answer: 'the swim', sources: ['a.md', 'b.md'] }),
      ])

      expect(clipped(answer)).toBe(answer)
    })
  })

  describe('withOnlyUtteranceAndReply', () => {
    const REPLY = ChatMessage.model('the swim')

    it('keeps the utterance and the reply of a replied turn, and no call', () => {
      const turn = HistoryTurn.of(
        [
          UTTERANCE,
          ChatMessage.modelToolCalls([GREP]),
          ChatMessage.toolCallResult('c1', 'x'),
          REPLY,
        ],
        TurnEndingKind.Replied,
      )

      expect(turn.withOnlyUtteranceAndReply().messages).toEqual([UTTERANCE, REPLY])
    })

    it('appends the sources of the accepted answer, ignoring a refused one before it', () => {
      const refused = new ToolCall('a1', 'answer_from_search', { answer: 'x', sources: ['c.md'] })
      const accepted = new ToolCall('a2', 'answer_from_search', {
        answer: 'x',
        sources: ['a.md', 'b'],
      })
      const turn = HistoryTurn.of(
        [
          UTTERANCE,
          ChatMessage.modelToolCalls([refused]),
          ChatMessage.toolCallRefusal('a1', 'search first'),
          ChatMessage.modelToolCalls([accepted]),
          ChatMessage.toolCallResult('a2', 'published'),
          REPLY,
        ],
        TurnEndingKind.Answered,
      )

      expect(turn.withOnlyUtteranceAndReply().messages).toEqual([
        UTTERANCE,
        ChatMessage.model('the swim\n\nSources: [[a]], [[b]]'),
      ])
    })

    it('keeps the reply alone when the accepted answer named no sources', () => {
      const answer = new ToolCall('a1', 'answer_from_search', { answer: 'x', sources: [] })
      const turn = HistoryTurn.of(
        [
          UTTERANCE,
          ChatMessage.modelToolCalls([answer]),
          ChatMessage.toolCallResult('a1', 'ok'),
          REPLY,
        ],
        TurnEndingKind.Answered,
      )

      expect(turn.withOnlyUtteranceAndReply().messages).toEqual([UTTERANCE, REPLY])
    })

    it('keeps a line naming the ending of a turn that stored no reply', () => {
      const turn = HistoryTurn.of(
        [UTTERANCE, ChatMessage.modelToolCalls([GREP]), ChatMessage.toolCallResult('c1', 'x')],
        TurnEndingKind.Exhausted,
      )

      expect(turn.withOnlyUtteranceAndReply().messages).toEqual([
        UTTERANCE,
        ChatMessage.model('Not done: the turn ran out of steps.'),
      ])
    })

    it('keeps Not done. for a turn saved before it ended', () => {
      const turn = HistoryTurn.of([UTTERANCE, REPLY], null)

      expect(turn.withOnlyUtteranceAndReply().messages).toEqual([
        UTTERANCE,
        ChatMessage.model('Not done.'),
      ])
    })
  })
})
