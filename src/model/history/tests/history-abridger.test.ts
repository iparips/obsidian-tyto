import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../providers/models/chat-message'
import { ToolCall } from '../../providers/models/tool-call'
import { HistoryTurn } from '../history-turn'
import { SessionHistory } from '../session-history'
import { HistoryAbridger } from '../history-abridger'
import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'

// A turn whose one call was refused, so each level shows whether it kept it.
const refusedTurn = (utterance: string): ChatMessage[] => [
  ChatMessage.user(utterance),
  ChatMessage.modelToolCalls([new ToolCall(`${utterance}-1`, 'glob_notes', { pattern: 'a' })]),
  ChatMessage.toolCallRefusal(`${utterance}-1`, 'load the skill'),
  ChatMessage.model('done'),
]

const finished = (utterance: string) =>
  HistoryTurn.of(refusedTurn(utterance), TurnEndingKind.Replied)

describe('HistoryAbridger', () => {
  describe('abridge', () => {
    it('sends an unmarked prefix and one current turn as stored, cutting nothing', () => {
      const history = SessionHistory.of(refusedTurn('restored'), [
        HistoryTurn.of(refusedTurn('now'), null),
      ])

      const abridged = HistoryAbridger.abridge(history)

      expect([abridged.getMessages(), abridged.getEarlierTurnsIfCut()]).toEqual([
        history.getMessages(),
        null,
      ])
    })

    it('sends the current turn whole, refusals included', () => {
      const history = SessionHistory.of(
        [],
        [finished('first'), HistoryTurn.of(refusedTurn('now'), null)],
      )

      expect(HistoryAbridger.abridge(history).currentTurn).toEqual(refusedTurn('now'))
    })

    it('sends the last finished turn with its refusals shortened', () => {
      const history = SessionHistory.of(
        [],
        [finished('first'), HistoryTurn.of(refusedTurn('now'), null)],
      )

      expect(HistoryAbridger.abridge(history).getEarlierTurnsIfCut()).toEqual([
        ChatMessage.user('first'),
        ChatMessage.modelToolCalls([new ToolCall('first-1', 'glob_notes', { pattern: 'a' })]),
        ChatMessage.toolCallRefusal('first-1', 'Refused.'),
        ChatMessage.model('done'),
      ])
    })

    it('clips the turn before the last finished one', () => {
      const long = HistoryTurn.of(
        [ChatMessage.user('first'), ChatMessage.toolCallResult('c', 'x'.repeat(600))],
        TurnEndingKind.Replied,
      )
      const history = SessionHistory.of([], [long, finished('second'), HistoryTurn.of([], null)])

      expect(HistoryAbridger.abridge(history).earlierTurns[1]).toEqual(
        ChatMessage.toolCallResult('c', `${'x'.repeat(500)}\n[clipped: 100 more characters]`),
      )
    })

    it('keeps only the utterance and reply of a turn three back', () => {
      const searched = HistoryTurn.of(
        [
          ChatMessage.user('first'),
          ChatMessage.modelToolCalls([new ToolCall('g', 'grep_notes', { pattern: 'swim' })]),
          ChatMessage.toolCallResult('g', 'found'),
          ChatMessage.model('done'),
        ],
        TurnEndingKind.Replied,
      )
      const history = SessionHistory.of(
        [],
        [searched, finished('second'), finished('third'), HistoryTurn.of([], null)],
      )

      expect(HistoryAbridger.abridge(history).earlierTurns.slice(0, 3)).toEqual([
        ChatMessage.user('first'),
        ChatMessage.model('done'),
        ChatMessage.user('second'),
      ])
    })

    it('sends a last finished turn past the cap clipped, as if one further back', () => {
      const large = HistoryTurn.of(
        [ChatMessage.user('first'), ChatMessage.toolCallResult('c', 'x'.repeat(20_001))],
        TurnEndingKind.Replied,
      )
      const history = SessionHistory.of([], [large, HistoryTurn.of([], null)])

      expect(HistoryAbridger.abridge(history).earlierTurns[1]).toEqual(
        ChatMessage.toolCallResult('c', `${'x'.repeat(500)}\n[clipped: 19,501 more characters]`),
      )
    })

    it('sends the current turn whole when it is past the cap', () => {
      const large = [ChatMessage.user('now'), ChatMessage.toolCallResult('c', 'x'.repeat(20_001))]
      const history = SessionHistory.of([], [finished('first'), HistoryTurn.of(large, null)])

      expect(HistoryAbridger.abridge(history).currentTurn).toEqual(large)
    })

    it('sends the same earlier turns to every ask of one turn', () => {
      const current = HistoryTurn.of(refusedTurn('now'), null)
      const turns = [finished('first'), finished('second'), finished('third')]
      const firstAsk = HistoryAbridger.abridge(SessionHistory.of([], [...turns, current]))
      const later = current.withMessage(ChatMessage.toolCallResult('x', 'y'.repeat(600)))

      const laterAsk = HistoryAbridger.abridge(SessionHistory.of([], [...turns, later]))

      expect(laterAsk.earlierTurns).toEqual(firstAsk.earlierTurns)
    })
  })
})
