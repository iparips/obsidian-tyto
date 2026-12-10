import { describe, expect, it } from 'vitest'
import { BudgetMessage } from '../budget-message'
import { aTurnBudget } from '../../../testUtils/builders'

const linesOf = (content: string): string[] => content.split('\n')

describe('BudgetMessage', () => {
  describe('build', () => {
    describe('when the turn has room left', () => {
      const roomLeftLines = () =>
        linesOf(BudgetMessage.build(aTurnBudget({ callsLeft: 20, runningLow: false })).content)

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

      it('tells the model to size the task: one call per search, two per note read and changed', () => {
        expect(roomLeftLines()[1]).toBe(
          'Size the task against what is left: about one call for each search, and two for each note you read and change.',
        )
      })

      it('tells the model most tasks fit and not to mention the budget', () => {
        expect(roomLeftLines()[2]).toBe('Most tasks fit: do them, and do not mention the budget.')
      })

      it('tells the model to ask only before its first tool call, past twice the calls left, naming the setting and a number', () => {
        expect(roomLeftLines()[3]).toBe(
          'Before your first tool call only, if the instruction itself shows the task needs more than twice the calls left, such as changing more notes than there are calls, make no tool call. Say it will not fit, and name the number to raise the Turn step budget setting to.',
        )
      })

      it('keeps the search-what-fits advice for a question', () => {
        expect(roomLeftLines()[4]).toBe(
          'A question that will not fit: search what fits, answer from it, and say what you did not search.',
        )
      })

      it('tells the model to start changes that may not fit, and that it will be asked what changed', () => {
        expect(roomLeftLines()[5]).toBe(
          'Changes that may not fit: start, and make them note by note. If the calls run out, you will be asked to say what changed.',
        )
      })
    })

    describe('when the turn is running low', () => {
      const runningLowLines = () =>
        linesOf(BudgetMessage.build(aTurnBudget({ callsLeft: 3, runningLow: true })).content)

      it('opens on the same count line as room left for the same counts', () => {
        const roomLeft = BudgetMessage.build(aTurnBudget({ callsLeft: 3, runningLow: false }))

        expect(runningLowLines()[0]).toBe(linesOf(roomLeft.content)[0])
      })

      it('says it is about to run out', () => {
        expect(runningLowLines()[1]).toBe('That is about to run out.')
      })

      it('tells a question to answer now, saying what it did not search and naming a number when that leaves it unanswered', () => {
        expect(runningLowLines()[2]).toBe(
          'If you are answering a question, stop searching and answer now from what you have. Say what you did not search, and if that leaves the question unanswered, name the number to raise the Turn step budget setting to.',
        )
      })

      it('tells changes to keep going and not stop to report', () => {
        expect(runningLowLines()[3]).toBe(
          'If you are changing notes, keep making the changes that fit, and do not stop to report: when the calls run out, you will be asked to say what changed.',
        )
      })
    })

    describe('when the turn has no calls left', () => {
      const spentLines = () =>
        linesOf(
          BudgetMessage.build(aTurnBudget({ callsLeft: 0, allowance: 20, runningLow: true }))
            .content,
        )

      it('says all of the allowance is spent and no tool can be called', () => {
        expect(spentLines()[0]).toBe(
          'This turn has spent all of its 20 calls, so no tool can be called now.',
        )
      })

      it('leaves out the count line and the batching advice', () => {
        expect(spentLines().join('\n')).not.toMatch(/calls left|batch/)
      })

      it('asks for what was done and what is left, counting a change only where a tool result shows it applied', () => {
        expect(spentLines()[1]).toBe(
          'Reply to the user in words only: what you did, and what is left undone. Count a note as changed only where a tool result above shows the change applied.',
        )
      })

      it('asks for the number to raise Turn step budget to, and says asking again would finish it', () => {
        expect(spentLines()[2]).toBe(
          'Then name the number to raise the Turn step budget setting to, counting what this turn spent and what the rest needs, and say that asking again after raising it would finish the task.',
        )
      })
    })

    describe('in every state', () => {
      it('names no tool, so it reads the same with search off', () => {
        const contents = [
          aTurnBudget({ callsLeft: 20, runningLow: false }),
          aTurnBudget({ callsLeft: 3, runningLow: true }),
          aTurnBudget({ callsLeft: 0, runningLow: true }),
        ].map((budget) => BudgetMessage.build(budget).content)

        contents.forEach((content) =>
          expect(content).not.toMatch(/_notes|_tags|answer_from_search|read_note/),
        )
      })
    })
  })
})
