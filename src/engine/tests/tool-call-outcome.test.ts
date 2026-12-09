import { describe, expect, it } from 'vitest'
import { ToolCallOutcome } from '../tool-call-outcome'

describe('ToolCallOutcome.buildChatMessage', () => {
  describe('when the outcome is refused', () => {
    it('builds a refusal answering the call id', () => {
      const message = ToolCallOutcome.refused('no tool named "x"').buildChatMessage('call-1')

      expect([message.isRefusal(), message.toolCallId, message.content]).toEqual([
        true,
        'call-1',
        'no tool named "x"',
      ])
    })
  })

  describe('when an edit that changed nothing is turned by asRefusal', () => {
    it('builds a refusal', () => {
      const outcome = ToolCallOutcome.of('anchor "x" not found in a.md').asRefusal()

      expect(outcome.buildChatMessage('call-1').isRefusal()).toBe(true)
    })
  })

  describe('when the outcome is not refused', () => {
    it('builds a plain result with the outcome result as content', () => {
      const outcomes = [
        ToolCallOutcome.of('three notes'),
        ToolCallOutcome.answered('the answer reached the panel', 'yes'),
        ToolCallOutcome.edited('inserted', { line: 1, ch: 0 }, 'editor'),
      ]

      const messages = outcomes.map((outcome) => outcome.buildChatMessage('call-1'))

      expect(messages.map((message) => [message.isRefusal(), message.content])).toEqual([
        [false, 'three notes'],
        [false, 'the answer reached the panel'],
        [false, 'inserted'],
      ])
    })
  })
})
