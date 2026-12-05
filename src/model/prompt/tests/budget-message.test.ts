import { describe, expect, it } from 'vitest'
import { BudgetMessage } from '../budget-message'
import { aTurnBudget } from '../../../testUtils/builders'

const linesOf = (content: string): string[] => content.split('\n')

describe('BudgetMessage', () => {
  describe('build', () => {
    describe('when the turn has room left', () => {
      it('states the calls left and the allowance from the budget', () => {
        const message = BudgetMessage.build(aTurnBudget({ callsLeft: 14, allowance: 20 }))

        expect(linesOf(message.content)[0]).toContain('This turn has 14 of its 20 calls left.')
      })

      it('states the batch cost from the budget rather than a constant', () => {
        const message = BudgetMessage.build(aTurnBudget({ batchedCallCost: 0.25 }))

        expect(linesOf(message.content)[0]).toContain(
          'each further call in the same reply costs 0.25, so batch the calls you already know you need.',
        )
      })

      it('tells the model to search what fits and say what it did not search', () => {
        const message = BudgetMessage.build(aTurnBudget({ runningLow: false }))

        expect(linesOf(message.content)[1]).toBe(
          'If what the question covers will not fit in what is left, search what fits, answer from it, and say what you did not search.',
        )
      })
    })

    describe('when the turn is running low', () => {
      it('tells the model it is about to run out, to stop searching and answer now', () => {
        const message = BudgetMessage.build(aTurnBudget({ callsLeft: 3, runningLow: true }))

        expect(linesOf(message.content)[1]).toBe(
          'That is about to run out. Stop searching, answer now from what you already have, and say what you did not search or did not finish.',
        )
      })
    })

    describe('in either state', () => {
      it('opens on the same first line for the same counts', () => {
        const roomLeft = BudgetMessage.build(aTurnBudget({ callsLeft: 3, runningLow: false }))
        const runningLow = BudgetMessage.build(aTurnBudget({ callsLeft: 3, runningLow: true }))

        expect(linesOf(runningLow.content)[0]).toBe(linesOf(roomLeft.content)[0])
      })

      it('names no tool, so it reads the same with search off', () => {
        const contents = [false, true].map(
          (runningLow) => BudgetMessage.build(aTurnBudget({ runningLow })).content,
        )

        contents.forEach((content) =>
          expect(content).not.toMatch(/_notes|_tags|answer_from_search|read_note/),
        )
      })
    })
  })
})
