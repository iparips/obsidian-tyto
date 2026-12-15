import { describe, expect, it } from 'vitest'
import { ClaudeCallOutcomes } from '../claude-call-outcomes.mjs'

describe('ClaudeCallOutcomes', () => {
  describe('ofAnswer', () => {
    it('sets answered true and carries every field given', () => {
      const init = { apiKeySource: 'none' }

      expect(
        ClaudeCallOutcomes.ofAnswer({
          findings: [],
          model: 'claude-opus-5-5',
          contextTokens: 1338,
          seconds: 9,
          init,
        }),
      ).toEqual({
        answered: true,
        findings: [],
        model: 'claude-opus-5-5',
        contextTokens: 1338,
        seconds: 9,
        init: { apiKeySource: 'none' },
      })
    })
  })

  describe('ofFailure', () => {
    it('sets answered false and init null without an init', () => {
      expect(ClaudeCallOutcomes.ofFailure({ reason: 'exit 1', detail: '', seconds: 2 })).toEqual({
        answered: false,
        reason: 'exit 1',
        detail: '',
        seconds: 2,
        init: null,
      })
    })
  })
})
