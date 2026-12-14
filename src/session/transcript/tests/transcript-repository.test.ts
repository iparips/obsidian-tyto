import { beforeEach, describe, expect, it } from 'vitest'
import { TurnEndingKind } from '../../../model'
import { TranscriptRepository } from '../transcript-repository'
import { RestoredCounts } from '../models/restored-counts'
import { ProviderCall } from '../models/record/provider-call'
import { PartName, StepCharge } from '../../../engine'
import { AnswerArrived } from '../../../model/providers/models/stream-timing'
import { TokenUsage } from '../../../model/providers/models/token-usage'
import { aTurnBudget } from '../../../testUtils/builders'
import { ChatMessage } from '../../../model/providers/models/chat-message'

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
    for (let index = 0; index < count; index++) transcript.progressLinePublished()
  }

  describe('when a session was restored', () => {
    beforeEach(() => {
      transcript = new TranscriptRepository(RestoredCounts.of(4, 0, 0))
    })

    it('starts the first recorded step past the restored history', () => {
      recordCall(6)

      expect(
        transcript
          .recordedSteps()
          .map((step) => [step.ranges.history.first, step.ranges.history.last]),
      ).toEqual([[4, 5]])
    })

    it('holds no steps from before the restore', () => {
      expect(transcript.isEmpty()).toBe(true)
    })
  })

  // The restored entries carry the previous session's progress lines and turns, so
  // a step counting either from zero renders that session's work as this one's.
  describe('when a restored session already holds progress lines and turns', () => {
    beforeEach(() => {
      transcript = new TranscriptRepository(RestoredCounts.of(4, 3, 2))
    })

    it('starts the first recorded step past the restored progress lines', () => {
      recordCall(6)

      expect(transcript.recordedSteps()[0].ranges.progressLines.first).toBe(3)
    })

    it('numbers the first recorded step past the restored turns', () => {
      recordCall(6)

      expect(transcript.recordedSteps()[0].position.turn).toBe(2)
    })

    it('numbers the step after an ending one turn on from the restored turns', () => {
      recordCall(6)
      transcript.recordEnding(TurnEndingKind.Replied, 6)
      recordCall(8)

      expect(transcript.recordedSteps()[1].position.turn).toBe(3)
    })
  })

  describe('when a turn step is recorded', () => {
    it('holds the history range it was sent', () => {
      recordCall(1)
      recordCall(3)

      expect(
        transcript
          .recordedSteps()
          .map((step) => [step.ranges.history.first, step.ranges.history.last]),
      ).toEqual([
        [0, 0],
        [1, 2],
      ])
    })

    it('holds a progress line range closed by the next recording', () => {
      recordCall(1)
      publishProgressLines(2)
      recordCall(3)

      const [first] = transcript.recordedSteps()
      expect([first.ranges.progressLines.first, first.ranges.progressLines.last]).toEqual([0, 1])
    })

    it('owns only the progress lines published between the recordings either side', () => {
      publishProgressLines(1)
      recordCall(1)
      publishProgressLines(2)
      recordCall(3)
      publishProgressLines(1)
      transcript.recordEnding(TurnEndingKind.Replied, 3)

      expect(
        transcript
          .recordedSteps()
          .map((step) => [step.ranges.progressLines.first, step.ranges.progressLines.last]),
      ).toEqual([
        [1, 2],
        [3, 3],
      ])
    })

    it('leaves the range empty for a step whose tool calls published nothing', () => {
      recordCall(1)
      transcript.recordEnding(TurnEndingKind.Replied, 1)

      expect(transcript.recordedSteps()[0].ranges.progressLines.isEmpty()).toBe(true)
    })
  })

  describe('when a step is charged', () => {
    it('attaches the charge to the open step, which is the one that sent the calls', () => {
      recordCall(1)

      transcript.recordCharge(new StepCharge(2.5, 3, 20))

      expect(transcript.recordedSteps()[0].response.charge).toEqual(new StepCharge(2.5, 3, 20))
    })

    it('leaves the earlier steps charges alone', () => {
      recordCall(1)
      transcript.recordCharge(new StepCharge(1, 1, 20))
      recordCall(2)

      transcript.recordCharge(new StepCharge(2.5, 4, 20))

      expect(transcript.recordedSteps()[0].response.charge).toEqual(new StepCharge(1, 1, 20))
    })

    it('records nothing when no step is open, since a charge with no step is a defect', () => {
      transcript.recordCharge(new StepCharge(1, 1, 20))

      expect(transcript.recordedSteps()).toEqual([])
    })

    it('keeps the earlier turns a step was sent through its charge and provider call', () => {
      const earlier = [ChatMessage.user('first'), ChatMessage.model('done')]
      transcript.recordCall(partsOf('prompt'), 3, null, earlier)

      transcript.recordCharge(new StepCharge(1, 1, 20))
      transcript.recordCallEnded(3400, null)

      expect(transcript.recordedSteps()[0].request.earlierTurnsSent).toEqual(earlier)
    })

    it('records no earlier turns for a call made without them', () => {
      recordCall(1)

      expect(transcript.recordedSteps()[0].request.earlierTurnsSent).toBeNull()
    })

    it('leaves a step uncharged when the provider call never reached the counter', () => {
      recordCall(1)

      expect(transcript.recordedSteps()[0].response.charge).toBeNull()
    })
  })

  describe('when a turn ends', () => {
    it('closes the last step open panel range', () => {
      recordCall(1)
      publishProgressLines(3)
      transcript.recordEnding(TurnEndingKind.Exhausted, 1)

      const [only] = transcript.recordedSteps()
      expect([only.ranges.progressLines.first, only.ranges.progressLines.last]).toEqual([0, 2])
    })

    it('holds the kind and the step the harness decided it at', () => {
      recordCall(1)
      recordCall(2)
      transcript.recordEnding(TurnEndingKind.Stuck, 2)

      expect(transcript.recordedEndings()).toEqual([
        { turn: 0, kind: TurnEndingKind.Stuck, step: 1 },
      ])
    })

    it('records answered with the turn and the step it ended at', () => {
      recordCall(1)
      transcript.recordEnding(TurnEndingKind.Answered, 1)

      expect(transcript.recordedEndings()).toEqual([
        { turn: 0, kind: TurnEndingKind.Answered, step: 0 },
      ])
    })

    it('starts the next turn past the reply that closed this one', () => {
      recordCall(1)
      transcript.recordEnding(TurnEndingKind.Replied, 2)
      recordCall(3)

      expect(
        transcript
          .recordedSteps()
          .map((step) => [step.ranges.history.first, step.ranges.history.last]),
      ).toEqual([
        [0, 0],
        [2, 2],
      ])
    })

    it('numbers the next turn steps from zero again', () => {
      recordCall(1)
      transcript.recordEnding(TurnEndingKind.Replied, 1)
      recordCall(2)

      expect(
        transcript.recordedSteps().map((step) => [step.position.turn, step.position.step]),
      ).toEqual([
        [0, 0],
        [1, 0],
      ])
    })
  })

  describe('when a part repeats', () => {
    it('keeps one version and cites it from both steps', () => {
      recordCall(1)
      recordCall(2)

      expect(
        transcript
          .recordedSteps()
          .map((step) => step.request.parts.find((part) => part.name === 'systemPrompt')?.version),
      ).toEqual([1, 1])
      expect(
        transcript.recordedParts().filter((part) => part.name === 'systemPrompt'),
      ).toHaveLength(1)
    })
  })

  describe('when a part changes mid-session', () => {
    it('keeps both versions in the order they were sent', () => {
      recordCall(1, 'prompt')
      recordCall(2, 'prompt with skill')

      expect(
        transcript
          .recordedParts()
          .filter((part) => part.name === 'systemPrompt')
          .map((part) => [part.version, part.text]),
      ).toEqual([
        [1, 'prompt'],
        [2, 'prompt with skill'],
      ])
    })

    it('cites the version each step was actually sent', () => {
      recordCall(1, 'prompt', 'note v1')
      recordCall(2, 'prompt', 'note v2')

      expect(
        transcript
          .recordedSteps()
          .map((step) => step.request.parts.find((part) => part.name === 'sessionTarget')?.version),
      ).toEqual([1, 2])
    })
  })

  describe('when nothing has been recorded', () => {
    it('reports itself empty, so the button has nothing to copy', () => {
      expect(transcript.isEmpty()).toBe(true)
    })
  })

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
