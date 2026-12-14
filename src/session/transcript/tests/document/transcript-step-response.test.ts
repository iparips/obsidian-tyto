import { describe, expect, it } from 'vitest'
import { TurnEndingKind } from '../../../../model'
import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { StepRange } from '../../models/record/step-range'
import { StepCharge } from '../../../../engine'
import { aGlob, aStep, documentOf } from '../../../../testUtils/transcript-documents'
import { ProviderCall } from '../../models/record/provider-call'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the turn steps a turn spent', () => {
    it('renders the sentence and the calls when a reply carried both', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [
          ChatMessage.user('find it'),
          ChatMessage.modelToolCalls([aGlob('**/a.md')], 'Searching the vault now.'),
          ChatMessage.toolCallResult('c1', 'a.md'),
        ],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)),
          aStep(1, new StepRange(1, 2), new StepRange(0, -1)),
        ],
      })

      expect(document).toContain('- text: Searching the vault now.')
      expect(document).toContain('- tool call glob_notes')
    })

    it('says the provider call did not return when the step recorded no reply', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [ChatMessage.user('find it')],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, -1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Failed, 0)],
      })

      expect(document).toContain('- no reply recorded: the provider call did not return')
      expect(document).not.toContain('nothing recorded')
    })

    it('says the reply was empty when the model answered with neither words nor calls', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [ChatMessage.user('find it'), ChatMessage.model('')],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, -1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Replied, 0)],
      })

      expect(document).toContain('- the model returned an empty reply')
    })

    it('names what the turn has spent and what the budget is, on a step that went fine', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [
          ChatMessage.user('find it'),
          ChatMessage.modelToolCalls([aGlob('**/a.md')]),
          ChatMessage.toolCallResult('c1', 'a.md'),
        ],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)).withCharge(new StepCharge(1, 1, 20)),
          aStep(1, new StepRange(1, 2), new StepRange(0, -1)),
        ],
      })

      expect(document).toContain('- Spend: 1 charged, 1 of 20 used')
    })

    // The case the line exists for: a reader comparing the charge against the
    // calls listed below it must not read the pair as a contradiction.
    it('names a charge that carries a half when the reply batched four calls', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [
          ChatMessage.user('find it'),
          ChatMessage.modelToolCalls([aGlob('**/a.md')]),
          ChatMessage.toolCallResult('c1', 'a.md'),
        ],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)).withCharge(
            new StepCharge(2.5, 3, 20),
          ),
          aStep(1, new StepRange(1, 2), new StepRange(0, -1)),
        ],
      })

      expect(document).toContain('- Spend: 2.5 charged, 3 of 20 used')
    })

    it('writes no budget line for a step whose provider call drew no charge', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [ChatMessage.user('find it')],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, -1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Failed, 0)],
      })

      expect(document).not.toContain('- Spend:')
    })

    // The honest fallback: the harness charged the step and kept no reply, which
    // is a defect in the record rather than a fact about the turn.
    it('falls back to nothing recorded when a charged step recorded no reply', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'find it' }],
        history: [ChatMessage.user('find it')],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)).withCharge(new StepCharge(1, 1, 20)),
        ],
        endings: [new RecordedEnding(0, TurnEndingKind.Exhausted, 0)],
      })

      expect(document).toContain('- nothing recorded')
    })
  })

  describe('the turn ran out and the summary request', () => {
    const SUMMARY = 'Changed a.md. Raise Turn step budget to 30 to finish.'

    it('writes the summary as the last step text when the request answered', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'tidy them' }],
        history: [
          ChatMessage.user('tidy them'),
          ChatMessage.modelToolCalls([aGlob('**/a.md')]),
          ChatMessage.toolCallResult('c1', 'a.md'),
          ChatMessage.model(SUMMARY),
        ],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)),
          aStep(1, new StepRange(1, 2), new StepRange(0, -1)),
        ],
        endings: [new RecordedEnding(0, TurnEndingKind.Exhausted, 1)],
      })

      expect(document).toContain(`- text: ${SUMMARY}`)
    })

    it('writes no reply recorded after the wait when the request failed', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'tidy them' }],
        history: [
          ChatMessage.user('tidy them'),
          ChatMessage.modelToolCalls([aGlob('**/a.md')]),
          ChatMessage.toolCallResult('c1', 'a.md'),
        ],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)),
          aStep(1, new StepRange(3, 3), new StepRange(0, -1)).withProviderCall(
            new ProviderCall(12000, null),
          ),
        ],
        endings: [new RecordedEnding(0, TurnEndingKind.Exhausted, 1)],
      })

      expect(document).toContain(
        '- no reply recorded: the provider call did not return after 12.0 s',
      )
    })
  })
})
