import { describe, expect, it } from 'vitest'
import { TrajectoryReader } from '../trajectory-reader'
import { ChatMessage, ToolCall } from '../../../../model/providers/types'

const call = (id: string, name: string, args: Record<string, unknown> = {}) =>
  new ToolCall(id, name, args)

describe('TrajectoryReader', () => {
  describe('read', () => {
    // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
    it('lists calls across steps in history order, each with its arguments and exact result', () => {
      const history = [
        ChatMessage.user('find the walk'),
        ChatMessage.modelToolCalls([call('a', 'resolve_date', { phrase: 'last week' })]),
        ChatMessage.toolCallResult('a', '2026-11-09 to 2026-11-15'),
        ChatMessage.modelToolCalls([call('b', 'glob_notes', { pattern: 'x/*' })]),
        ChatMessage.toolCallResult('b', 'Refused: nothing matched'),
        ChatMessage.model('The walk was Saltmarsh Point.'),
      ]

      expect(TrajectoryReader.read(history)).toEqual([
        {
          name: 'resolve_date',
          args: { phrase: 'last week' },
          result: '2026-11-09 to 2026-11-15',
          refused: false,
        },
        {
          name: 'glob_notes',
          args: { pattern: 'x/*' },
          result: 'Refused: nothing matched',
          refused: false,
        },
      ])
    })

    it('lists all three calls of a batch in one step', () => {
      const history = [
        ChatMessage.modelToolCalls([
          call('a', 'read_note'),
          call('b', 'read_note'),
          call('c', 'read_note'),
        ]),
        ChatMessage.toolCallResult('a', 'one'),
        ChatMessage.toolCallResult('b', 'two'),
        ChatMessage.toolCallResult('c', 'three'),
      ]

      expect(TrajectoryReader.read(history).map((recorded) => recorded.result)).toEqual([
        'one',
        'two',
        'three',
      ])
    })

    it('records a call answered by a refusal as refused, with the reason as its result', () => {
      const history = [
        ChatMessage.modelToolCalls([call('a', 'grep_notes')]),
        ChatMessage.toolCallRefusal('a', 'no skill in this vault is named x'),
      ]

      expect(TrajectoryReader.read(history)).toEqual([
        {
          name: 'grep_notes',
          args: {},
          result: 'no skill in this vault is named x',
          refused: true,
        },
      ])
    })

    it('records a call with no result in the history as not refused, with an empty result', () => {
      const history = [ChatMessage.modelToolCalls([call('a', 'grep_notes')])]

      expect(TrajectoryReader.read(history)).toEqual([
        { name: 'grep_notes', args: {}, result: '', refused: false },
      ])
    })

    it('adds nothing for user and text-only assistant messages', () => {
      expect(TrajectoryReader.read([ChatMessage.user('hi'), ChatMessage.model('hello')])).toEqual(
        [],
      )
    })
  })
})
