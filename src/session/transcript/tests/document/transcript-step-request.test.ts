import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { StepRange } from '../../models/record/step-range'
import { TurnBudget } from '../../../../model'
import { aTurnBudget } from '../../../../testUtils/builders'
import { aPart, documentOf, twoSteps } from '../../../../testUtils/transcript-documents'
import { StepPosition } from '../../models/record/step-position'
import { StepRanges } from '../../models/record/step-ranges'
import { RecordedRequest } from '../../models/record/recorded-request'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the turn steps a turn spent', () => {
    it('writes a section per turn step, each naming the parts it was sent', () => {
      const document = documentOf(twoSteps())

      expect(document).toContain('### Turn step 1')
      expect(document).toContain('### Turn step 2')
      expect(document).toContain('- system prompt v1, date v1, note context v1')
    })

    it('names the history messages sent since the step before it', () => {
      const document = documentOf(twoSteps())

      expect(document).toContain('- user: find it')
      expect(document).toContain('- tool result\n\n  ```text\n  a.md\n  ```')
    })

    it('names what the model returned, read off the step that follows it', () => {
      const document = documentOf(twoSteps())

      expect(document).toContain('- tool call glob_notes')
      expect(document).toContain('"pattern": "**/a.md"')
      expect(document).toContain('"pattern": "**/b.md"')
    })

    describe('the budget line in the Request block', () => {
      const aStepSent = (budget: TurnBudget | null) =>
        new RecordedTurnStep(
          new StepPosition(0, 0),
          new StepRanges(new StepRange(0, 0), new StepRange(0, -1)),
          new RecordedRequest(aPart(), budget),
        )

      const requestOf = (budget: TurnBudget | null): string[] => {
        const lines = documentOf({
          entries: [{ kind: 'user', text: 'find it' }],
          history: [ChatMessage.user('find it')],
          steps: [aStepSent(budget)],
        }).split('\n')
        const opening = lines.indexOf('Request to model')
        return lines.slice(opening + 1, opening + 3)
      }

      it('writes the calls left under the cited parts when there is room left', () => {
        expect(requestOf(aTurnBudget({ callsLeft: 14, allowance: 20 }))).toEqual([
          '- system prompt v1, date v1, note context v1',
          '- budget: 14 of 20 calls left',
        ])
      })

      it('says the model was told to answer now when running low', () => {
        expect(requestOf(aTurnBudget({ callsLeft: 3, allowance: 20, runningLow: true }))[1]).toBe(
          '- budget: 3 of 20 calls left, told to answer now',
        )
      })

      it('names tools off for the summary on a step sent with no calls left', () => {
        expect(requestOf(aTurnBudget({ callsLeft: 0, allowance: 20, runningLow: true }))[1]).toBe(
          '- budget: 0 of 20 calls left, tools off for the summary',
        )
      })

      it('writes no budget line for a step recorded without a budget', () => {
        expect(requestOf(null).join('\n')).not.toContain('- budget:')
      })
    })
  })
})
