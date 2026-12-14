import { describe, expect, it } from 'vitest'
import { TurnEndingKind } from '../../../../model'
import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { PanelEntry } from '../../../models/panel-state'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { ProviderCall } from '../../models/record/provider-call'
import { StepRange } from '../../models/record/step-range'
import { StepCharge } from '../../../../engine'
import { TokenUsage } from '../../../../model/providers/models/token-usage'
import { AnswerArrived } from '../../../../model/providers/models/stream-timing'
import { aGlob, aStep, documentOf } from '../../../../testUtils/transcript-documents'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the turn steps a turn spent', () => {
    describe('the Call line in the Response block', () => {
      const aGlobStep = (providerCall: ProviderCall) => ({
        entries: [{ kind: 'user', text: 'find it' }] as PanelEntry[],
        history: [
          ChatMessage.user('find it'),
          ChatMessage.modelToolCalls([aGlob('**/a.md')]),
          ChatMessage.toolCallResult('c1', 'a.md'),
        ],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1))
            .withCharge(new StepCharge(1, 1, 20))
            .withProviderCall(providerCall),
          aStep(1, new StepRange(1, 2), new StepRange(0, -1)),
        ],
      })

      const responseOf = (document: string): string[] => {
        const lines = document.split('\n')
        const opening = lines.indexOf('Response from model')
        return lines.slice(opening + 1, opening + 3)
      }

      it('names the duration, the tokens and the spend on one line when the step was charged', () => {
        const document = documentOf(aGlobStep(new ProviderCall(3400, new TokenUsage(5200, 140))))

        expect(responseOf(document)[0]).toBe(
          '- Call: 3.4 s, 5,200 prompt and 140 completion tokens. Spend: 1 charged, 1 of 20 used',
        )
      })

      it('names the duration and the tokens on a line of their own when the step was not charged', () => {
        const document = documentOf({
          entries: [{ kind: 'user', text: 'do it' }],
          history: [ChatMessage.user('do it'), ChatMessage.model('Done.')],
          steps: [
            aStep(0, new StepRange(0, 0), new StepRange(0, -1)).withProviderCall(
              new ProviderCall(2100, new TokenUsage(5600, 80)),
            ),
          ],
          endings: [new RecordedEnding(0, TurnEndingKind.Replied, 0)],
        })

        expect(responseOf(document)).toEqual([
          '- Call: 2.1 s, 5,600 prompt and 80 completion tokens',
          '- text: Done.',
        ])
      })

      it('names the duration alone before the spend when the response carried no usage', () => {
        const document = documentOf(aGlobStep(new ProviderCall(3400, null)))

        expect(responseOf(document)[0]).toBe('- Call: 3.4 s. Spend: 1 charged, 1 of 20 used')
      })

      describe('when the call streamed an answer', () => {
        it('names the first answer and the rate between the duration and the tokens', () => {
          const document = documentOf(
            aGlobStep(
              new ProviderCall(3400, new TokenUsage(5200, 440), new AnswerArrived(400, 1200, 3400)),
            ),
          )

          expect(responseOf(document)[0]).toBe(
            '- Call: 3.4 s, first answer 1.2 s, 147 tok/s, 5,200 prompt and 440 completion tokens. Spend: 1 charged, 1 of 20 used',
          )
        })

        it('names the first answer alone when the call carried no usage', () => {
          const document = documentOf(
            aGlobStep(new ProviderCall(3400, null, new AnswerArrived(400, 1200, 3400))),
          )

          expect(responseOf(document)[0]).toBe(
            '- Call: 3.4 s, first answer 1.2 s. Spend: 1 charged, 1 of 20 used',
          )
        })
      })

      describe('when the user cancelled after the first answer arrived', () => {
        it('names the first answer on the no-reply line, and no rate', () => {
          const document = documentOf({
            entries: [{ kind: 'user', text: 'find it' }],
            history: [ChatMessage.user('find it')],
            steps: [
              aStep(0, new StepRange(0, 0), new StepRange(0, -1)).withProviderCall(
                new ProviderCall(5000, null, new AnswerArrived(2000, 2000, 2000)),
              ),
            ],
            endings: [new RecordedEnding(0, TurnEndingKind.Cancelled, 0)],
          })

          expect(responseOf(document)[0]).toBe(
            '- no reply recorded: the provider call did not return after 5.0 s, first answer 2.0 s',
          )
        })
      })

      describe('when the provider call did not return', () => {
        const aFailedStep = () =>
          documentOf({
            entries: [{ kind: 'user', text: 'find it' }],
            history: [ChatMessage.user('find it')],
            steps: [
              aStep(0, new StepRange(0, 0), new StepRange(0, -1)).withProviderCall(
                new ProviderCall(12000, null),
              ),
            ],
            endings: [new RecordedEnding(0, TurnEndingKind.Failed, 0)],
          })

        it('says how long it ran before it ended', () => {
          expect(responseOf(aFailedStep())[0]).toBe(
            '- no reply recorded: the provider call did not return after 12.0 s',
          )
        })

        it('writes no Call line', () => {
          expect(aFailedStep()).not.toContain('- Call:')
        })
      })
    })
  })
})
