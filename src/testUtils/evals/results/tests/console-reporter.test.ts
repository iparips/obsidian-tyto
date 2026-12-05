import { describe, expect, it, vi } from 'vitest'
import { ConsoleReporter } from '../console-reporter'
import { SuiteRun } from '../suite-run'
import { CaseTally } from '../../report/case-tally'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  pluginVersion: '0.5.6',
  startedAt: new Date(2026, 11, 5),
}
const BROKEN = CheckedAssertion.broken('conversation', 'ending', 'answered', 'stuck')

describe('ConsoleReporter', () => {
  describe('reportCase', () => {
    it('prints the log of each failed run only', () => {
      const printFn = vi.fn()
      const tally = CaseTally.of(
        anEvalCase({ id: 'mornington-walk', runs: 2 }),
        [new RunPassed([]), new RunFailed([BROKEN])],
        [aRunRecord(), aRunRecord()],
      )

      new ConsoleReporter(SUITE_RUN, printFn).reportCase(tally)

      expect(printFn.mock.calls.map((call) => String(call[0]).split('\n')[0])).toEqual([
        '# A group: mornington-walk, run 2 of 2: failed',
      ])
    })
  })

  describe('getResultsPath', () => {
    it('has no path, since nothing is written', () => {
      expect(new ConsoleReporter(SUITE_RUN).getResultsPath()).toBeNull()
    })
  })
})
