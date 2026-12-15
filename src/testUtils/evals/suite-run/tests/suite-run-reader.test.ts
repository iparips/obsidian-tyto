import { describe, expect, it } from 'vitest'
import { SuiteRunReader } from '../suite-run-reader'

describe('SuiteRunReader', () => {
  describe('read', () => {
    it('records the provider, model and reasoning effort', () => {
      const run = SuiteRunReader.read('mistral', 'mistral-medium-latest', 'high', {
        commit: 'abc1234',
        uncommittedChanges: false,
      })

      expect([run.provider, run.model, run.reasoningEffort]).toEqual([
        'mistral',
        'mistral-medium-latest',
        'high',
      ])
    })
  })
})
