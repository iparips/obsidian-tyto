import { describe, expect, it } from 'vitest'
import { CaseTally } from '../case-tally'
import { CaseTotals } from '../case-totals'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'

const PASSED = new RunPassed([])
const FAILED = new RunFailed([
  CheckedAssertion.broken('conversation', 'ending', 'replied', 'stuck'),
])
const ERRORED = new RunErrored('API responded 429: slow down')

const tallyOf = (...outcomes: RunOutcome[]) =>
  CaseTally.of(anEvalCase({ passRate: 0.5, runs: outcomes.length }), outcomes, [])

describe('CaseTotals', () => {
  describe('describe', () => {
    it('counts each verdict and the cases passing every run', () => {
      const tallies = [
        tallyOf(PASSED, PASSED),
        tallyOf(PASSED, FAILED),
        tallyOf(FAILED, FAILED),
        tallyOf(ERRORED, ERRORED),
      ]

      expect(CaseTotals.describe(tallies)).toBe(
        '2 of 4 cases passed, 1 failed, 1 errored. 1 passed every run.',
      )
    })
  })
})
