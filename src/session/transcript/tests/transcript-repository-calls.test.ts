import { beforeEach, describe, expect, it } from 'vitest'
import { TranscriptRepository } from '../transcript-repository'
import { ProviderCall } from '../models/record/provider-call'
import { PartName, StepCharge } from '../../../engine'
import { AnswerArrived } from '../../../model/providers/models/stream-timing'
import { TokenUsage } from '../../../model/providers/models/token-usage'
import { aTurnBudget } from '../../../testUtils/builders'

// A recorded step holds only what it did not share with the steps around it, so
// the reported session's twenty globs keep two system prompts rather than
// twenty.
describe('TranscriptRepository', () => {
  let transcript: TranscriptRepository

  beforeEach(() => {
    transcript = new TranscriptRepository()
  })

  const partsOf = (systemPrompt: string, target = 'note v1'): ReadonlyMap<PartName, string> =>
    new Map<PartName, string>([
      ['systemPrompt', systemPrompt],
      ['dateMessage', 'today'],
      ['sessionTarget', target],
    ])

  const recordCall = (historyLength: number, systemPrompt = 'prompt', target = 'note v1') =>
    transcript.recordCall(partsOf(systemPrompt, target), historyLength)

  const publishProgressLines = (count: number) => {
    Array.from({ length: count }).forEach(() => transcript.progressLinePublished())
  }

  describe('when a call is recorded with a budget', () => {
    it('keeps the budget on the step', () => {
      transcript.recordCall(partsOf('prompt'), 1, aTurnBudget({ callsLeft: 14 }))

      expect(transcript.recordedSteps()[0].request.budget).toEqual({
        callsLeft: 14,
        allowance: 20,
        batchedCallCost: 0.5,
        runningLow: false,
      })
    })

    it('keeps the budget once the step is charged', () => {
      transcript.recordCall(partsOf('prompt'), 1, aTurnBudget({ callsLeft: 14 }))

      transcript.recordCharge(new StepCharge(1, 7, 20))

      expect(transcript.recordedSteps()[0].request.budget?.callsLeft).toBe(14)
    })

    it('adds no date message version when only the count changed', () => {
      transcript.recordCall(partsOf('prompt'), 1, aTurnBudget({ callsLeft: 20 }))
      transcript.recordCall(partsOf('prompt'), 2, aTurnBudget({ callsLeft: 19 }))

      expect(transcript.recordedParts().filter((part) => part.name === 'dateMessage')).toHaveLength(
        1,
      )
    })
  })

  describe('when a call is recorded without a budget', () => {
    it('keeps the step budget null', () => {
      recordCall(1)

      expect(transcript.recordedSteps()[0].request.budget).toBeNull()
    })
  })

  describe('when a provider call ends', () => {
    describe('when a step is open', () => {
      it('puts the duration and usage on the step', () => {
        recordCall(1)

        transcript.recordCallEnded(3400, new TokenUsage(5200, 140))

        expect(transcript.recordedSteps()[0].response.providerCall).toEqual(
          new ProviderCall(3400, new TokenUsage(5200, 140)),
        )
      })

      it('puts the stream timing on the step beside the duration and usage', () => {
        recordCall(1)

        transcript.recordCallEnded(3400, null, new AnswerArrived(400, 1200, 3400))

        expect(transcript.recordedSteps()[0].response.providerCall).toEqual(
          new ProviderCall(3400, null, new AnswerArrived(400, 1200, 3400)),
        )
      })

      it('keeps the duration once the step is charged', () => {
        recordCall(1)
        transcript.recordCallEnded(3400, null)

        transcript.recordCharge(new StepCharge(1, 1, 20))

        expect(transcript.recordedSteps()[0].response.providerCall).toEqual(
          new ProviderCall(3400, null),
        )
      })

      it('keeps the duration once the next step closes its progress lines', () => {
        recordCall(1)
        transcript.recordCallEnded(3400, null)
        publishProgressLines(2)

        recordCall(2)

        expect(transcript.recordedSteps()[0].response.providerCall).toEqual(
          new ProviderCall(3400, null),
        )
      })
    })

    describe('when the call returned no usage', () => {
      it('puts the duration on the step with null usage', () => {
        recordCall(1)

        transcript.recordCallEnded(12000, null)

        expect(transcript.recordedSteps()[0].response.providerCall).toEqual(
          new ProviderCall(12000, null),
        )
      })
    })

    describe('when no step was recorded', () => {
      it('records nothing, since a call with no step is a defect', () => {
        transcript.recordCallEnded(3400, null)

        expect(transcript.recordedSteps()).toEqual([])
      })
    })
  })
})
