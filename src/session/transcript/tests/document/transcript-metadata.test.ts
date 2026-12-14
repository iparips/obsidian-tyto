import { describe, expect, it } from 'vitest'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { ProviderCall } from '../../models/record/provider-call'
import { StepRange } from '../../models/record/step-range'
import { aStep, documentOf } from '../../../../testUtils/transcript-documents'
import { TokenUsage } from '../../../../model/providers/models/token-usage'
import { AnswerArrived } from '../../../../model/providers/models/stream-timing'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the metadata table', () => {
    it('names the note, the model and the search setting', () => {
      const document = documentOf({
        settings: { editModel: 'mistral-medium-latest', searchEnabled: true },
      })

      expect(document).toContain('| Note | Journal/09-09-Wed.md |')
      expect(document).toContain('| Model | mistral-medium-latest |')
      expect(document).toContain('| Search | enabled |')
    })

    it('never names the API key, which is what makes a transcript safe to paste', () => {
      const document = documentOf({ settings: { mistralApiKey: 'sk-do-not-copy-me' } })

      expect(document).not.toContain('sk-do-not-copy-me')
      expect(document.toLowerCase()).not.toContain('api key')
    })

    it('counts the conversation turns and the turn steps it spent', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'do it' }],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, -1))],
      })

      expect(document).toContain('| Turns | 1 conversation turn, 1 turn step |')
    })

    describe('the Model time row', () => {
      const aTimedStep = (step: number, durationMs: number) =>
        aStep(step, new StepRange(step, step), new StepRange(0, -1)).withProviderCall(
          new ProviderCall(durationMs, null),
        )

      const modelTimeOf = (steps: RecordedTurnStep[]): string | undefined =>
        documentOf({ entries: [{ kind: 'user', text: 'do it' }], steps })
          .split('\n')
          .find((line) => line.startsWith('| Model time |'))

      it('names the count, total, median and slowest of the calls', () => {
        const steps = [aTimedStep(0, 1000), aTimedStep(1, 6000), aTimedStep(2, 2000)]

        expect(modelTimeOf(steps)).toBe(
          '| Model time | 3 calls: 9.0 s total, 2.0 s median, 6.0 s slowest |',
        )
      })

      it('takes the mean of the middle two as the median of an even count', () => {
        const steps = [1000, 1000, 2000, 6000].map((durationMs, step) =>
          aTimedStep(step, durationMs),
        )

        expect(modelTimeOf(steps)).toBe(
          '| Model time | 4 calls: 10.0 s total, 1.5 s median, 6.0 s slowest |',
        )
      })

      it('says 1 call when only one was timed', () => {
        expect(modelTimeOf([aTimedStep(0, 6000)])).toBe(
          '| Model time | 1 call: 6.0 s total, 6.0 s median, 6.0 s slowest |',
        )
      })

      it('appends the first answer and rate medians after slowest when calls streamed', () => {
        const streamed = (step: number, firstAnswerMs: number, completion: number) =>
          aStep(step, new StepRange(step, step), new StepRange(0, -1)).withProviderCall(
            new ProviderCall(
              3000,
              new TokenUsage(5000, completion),
              new AnswerArrived(0, firstAnswerMs, 2000),
            ),
          )
        const steps = [streamed(0, 1000, 200), streamed(1, 2000, 294), streamed(2, 4000, 400)]

        expect(modelTimeOf(steps)).toBe(
          '| Model time | 3 calls: 9.0 s total, 3.0 s median, 3.0 s slowest, first answer 2.0 s median, 147 tok/s median |',
        )
      })

      it('reads none timed when no step recorded a call', () => {
        const steps = [aStep(0, new StepRange(0, 0), new StepRange(0, -1))]

        expect(modelTimeOf(steps)).toBe('| Model time | none timed |')
      })
    })
  })

  describe('the copied stamp', () => {
    // The zone is the machine's, so the row is bounded rather than named: a
    // suite that names one zone fails on a machine in another.
    it('names the day and time the transcript was copied', () => {
      const document = documentOf({ entries: [{ kind: 'user', text: 'hello' }] })

      expect(document).toContain('| Copied | 2026-09-10 15:25 ')
    })
  })
})
