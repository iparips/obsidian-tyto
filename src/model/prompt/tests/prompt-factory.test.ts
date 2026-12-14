import { describe, expect, it } from 'vitest'
import { PromptFactory } from '../prompt-factory'
import { ModelRequest } from '../../model-request'
import { ModelCapabilities } from '../../model-capabilities'
import { StepContext } from '../../step-context'
import { Today } from '../../today'
import { AgentsMdChain } from '../../../agents'
import { DateMessage } from '../date-message'
import { BudgetMessage } from '../budget-message'
import { ChatMessage } from '../../providers/types'
import { TurnBudget } from '../../turn-budget'
import { aTurnBudget } from '../../../testUtils/builders'
import { EarlierTurnsSection } from '../system-prompt-sections/earlier-turns-section'

const aRequest = (today?: Today, budget: TurnBudget = aTurnBudget()): ModelRequest =>
  new ModelRequest(
    new ModelCapabilities([], false, []),
    new AgentsMdChain([]),
    new StepContext(null, 1, today, budget),
    [],
  )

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

    it('builds the budget message from the budget the request carries', () => {
      const budget = aTurnBudget({ callsLeft: 14 })

      const parts = PromptFactory.build(aRequest(undefined, budget))

      expect(parts.budgetMessage).toEqual(BudgetMessage.build(budget))
    })

    it('carries the earlier-turns statement in the system prompt of a request with no earlier turn', () => {
      const parts = PromptFactory.build(aRequest())

      expect(parts.systemPrompt.content).toContain(EarlierTurnsSection.build())
    })

    it('leaves the date message as the day alone, with no count in it', () => {
      const today = Today.of(new Date(2026, 10, 19, 9))

      const parts = PromptFactory.build(aRequest(today, aTurnBudget({ callsLeft: 14 })))

      expect(parts.dateMessage).toEqual(DateMessage.build(today))
    })
  })
})

describe('ModelRequestParts', () => {
  describe('asMessagesAround', () => {
    it('sends the budget message after the date and before the note context', () => {
      const parts = PromptFactory.build(aRequest())
      const history = [ChatMessage.user('hello')]

      expect(parts.asMessagesAround(history)).toEqual([
        parts.systemPrompt,
        ...history,
        parts.dateMessage,
        parts.budgetMessage,
        parts.sessionTarget,
      ])
    })
  })
})
