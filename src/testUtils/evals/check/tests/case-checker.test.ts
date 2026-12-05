import { describe, expect, it } from 'vitest'
import { CaseChecker } from '../case-checker'
import { CheckedAssertion } from '../checked-assertion'
import { RunErrored, RunFailed, RunPassed } from '../run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRecordedCall, aRunRecord } from '../../run-record-builder'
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
          conversation: { ending: TurnEndingKind.Replied, answer: null },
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
  })
})
