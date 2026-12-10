import { describe, expect, it } from 'vitest'
import { SuiteSummary } from '../suite-summary'
import { CaseTally } from '../case-tally'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'

const PASSED = new RunPassed([])
const FAILED = new RunFailed([
  CheckedAssertion.broken('conversation', 'ending', 'replied', 'exhausted'),
])
const ERRORED = new RunErrored('API responded 429: slow down')

const tallyOf = (id: string, group: string, outcomes: RunOutcome[]) =>
  CaseTally.of(anEvalCase({ id, group, runs: outcomes.length }), outcomes, [])

describe('SuiteSummary', () => {
  describe('build', () => {
    it('lists groups in the configured order, then unlisted ones alphabetically, a line per case', () => {
      const summary = SuiteSummary.build([
        tallyOf('zebra', 'zz-extra', [PASSED]),
        tallyOf('grandma-visit', 'editing-a-note', [PASSED, PASSED]),
        tallyOf('mornington-walk', 'questions-about-my-notes', [PASSED, FAILED]),
        tallyOf('aardvark', 'aa-extra', [ERRORED, ERRORED]),
      ])

      expect(summary.split('\n')).toEqual([
        'Questions about my notes: 0 of 1 passed, 0 every run',
        '  fail  mornington-walk          1/2  conversation.ending broke in 1 of 2 runs: expected replied, got exhausted',
        'Editing a note: 1 of 1 passed, 1 every run',
        '  pass  grandma-visit            2/2',
        'Aa extra: 0 of 1 passed, 0 every run',
        '  error aardvark                 2 of 2 errored',
        'Zz extra: 1 of 1 passed, 1 every run',
        '  pass  zebra                    1/1',
      ])
    })
  })
})
