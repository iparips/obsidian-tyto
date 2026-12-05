import { describe, expect, it } from 'vitest'
import { PromptFactory } from '..'
import { ModelRequest } from '../../model-request'
import { Today } from '../../today'
import { AgentsMdChain } from '../../../agents/agents-md-chain'
import { DateMessage } from '../date-message'

const aRequest = (today?: Today): ModelRequest =>
  new ModelRequest(null, [], new AgentsMdChain([]), [], [], false, 1, today)

describe('PromptFactory', () => {
  describe('build', () => {
    it('names the request day in the date message', () => {
      const parts = PromptFactory.build(aRequest(Today.of(new Date(2026, 10, 19, 9))))

      expect(parts.dateMessage.content.split('\n')[0]).toBe(
        'Today is 2026-11-19 (Thursday), in week 47, which began Monday 2026-11-16.',
      )
    })

    it('names the system today when the request was built without a day', () => {
      const parts = PromptFactory.build(aRequest())

      expect(parts.dateMessage.content).toBe(DateMessage.build(Today.of()).content)
    })
  })
})
