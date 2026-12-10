import { describe, expect, it } from 'vitest'
import { CaseChecker } from '../case-checker'
import { CheckedAssertion } from '../checked-assertion'
import { RunErrored, RunFailed, RunPassed } from '../run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRecordedCall, aRunRecord, aTurnRecord } from '../../run-record-builder'
import { TurnResult } from '../../../../engine/turn/ending/turn-result'
import { TurnEndingKind } from '../../../../engine/turn/ending/turn-ending-kind'
import { Outcomes } from '../../../../shared/models/outcome'

const SCRIPTED = CheckedAssertion.held(
  'given',
  'answers',
  'a scripted answer for every question',
  'every question answered',
)
const NOTHING_CHANGED = CheckedAssertion.held(
  'vault',
  'changed_only',
  'nothing changed',
  'nothing changed',
)

describe('CaseChecker', () => {
  describe('check', () => {
    it('errors a provider failure, whatever the calls', () => {
      const record = aRunRecord({
        calls: [aRecordedCall('ask_user')],
        result: TurnResult.of(
          TurnEndingKind.Failed,
          Outcomes.failure('chat', 'API responded 429: slow down'),
        ),
      })

      expect(CaseChecker.check(anEvalCase(), record)).toEqual(
        new RunErrored('API responded 429: slow down'),
      )
    })

    it('errors a run that passed its time limit', () => {
      expect(CaseChecker.check(anEvalCase(), aRunRecord({ timedOut: true }))).toEqual(
        new RunErrored('the run passed its time limit and was cancelled'),
      )
    })

    it('breaks the given assertion for an unscripted ask, naming the question', () => {
      const outcome = CaseChecker.check(
        anEvalCase(),
        aRunRecord({ unscriptedAsks: ['ask_user: which list?'] }),
      )

      expect(outcome).toEqual(
        new RunFailed([
          CheckedAssertion.broken(
            'given',
            'answers',
            'a scripted answer for every question',
            'ask_user: which list?',
          ),
          NOTHING_CHANGED,
        ]),
      )
    })

    it('passes keeping every held assertion from every section', () => {
      const evalCase = anEvalCase({
        expectations: {
          vault: null,
          toolCalls: {
            called: ['resolve_date'],
            notCalled: [],
            before: [],
            oneOf: [],
            calledWith: [],
            noEdit: false,
            maxTurnSteps: null,
          },
          conversation: { ending: TurnEndingKind.Replied, answer: null, reply: null },
          turns: new Map(),
        },
      })

      expect(
        CaseChecker.check(evalCase, aRunRecord({ calls: [aRecordedCall('resolve_date')] })),
      ).toEqual(
        new RunPassed([
          SCRIPTED,
          NOTHING_CHANGED,
          CheckedAssertion.held('tool_calls', 'called', 'resolve_date called', 'resolve_date'),
          CheckedAssertion.held('conversation', 'ending', 'replied', 'replied'),
        ]),
      )
    })

    describe('when the case gives several utterances', () => {
      const REPLIED = aTurnRecord()
      const expectingTurn2Ending = () =>
        anEvalCase({
          utterances: ['what was hard', 'tell me more'],
          expectations: {
            vault: null,
            toolCalls: null,
            conversation: null,
            turns: new Map([
              [
                2,
                {
                  toolCalls: null,
                  conversation: { ending: TurnEndingKind.Replied, answer: null, reply: null },
                },
              ],
            ]),
          },
        })

      it('errors a run whose first turn failed', () => {
        const failed = aTurnRecord({
          result: TurnResult.of(
            TurnEndingKind.Failed,
            Outcomes.failure('chat', 'API responded 500'),
          ),
        })

        expect(
          CaseChecker.check(expectingTurn2Ending(), aRunRecord({ turns: [failed, REPLIED] })),
        ).toEqual(new RunErrored('API responded 500'))
      })

      it('holds a passing turn 2 check, labelled turn 2', () => {
        const outcome = CaseChecker.check(
          expectingTurn2Ending(),
          aRunRecord({ turns: [REPLIED, REPLIED] }),
        )

        expect(outcome).toEqual(
          new RunPassed([
            SCRIPTED,
            NOTHING_CHANGED,
            CheckedAssertion.held('turn 2 conversation', 'ending', 'replied', 'replied'),
          ]),
        )
      })

      it('breaks a check on a turn that never ran', () => {
        const outcome = CaseChecker.check(expectingTurn2Ending(), aRunRecord({ turns: [REPLIED] }))

        expect(outcome).toEqual(
          new RunFailed([
            SCRIPTED,
            NOTHING_CHANGED,
            CheckedAssertion.broken('turn 2 conversation', 'ran', 'turn 2 ran', 'did not run'),
          ]),
        )
      })
    })
  })

  describe('CheckedAssertion.inTurn', () => {
    const assertion = CheckedAssertion.broken('conversation', 'reply.contains', 'evening', 'x')

    it('keeps the verdict and reads its section as the turn', () => {
      expect(assertion.inTurn(2)).toEqual(
        CheckedAssertion.broken('turn 2 conversation', 'reply.contains', 'evening', 'x'),
      )
    })

    it('keys apart from the same assertion in another turn', () => {
      expect(assertion.inTurn(2).getKey()).not.toBe(assertion.inTurn(3).getKey())
    })
  })
})
