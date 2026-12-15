import { describe, expect, it, vi } from 'vitest'
import { ConsoleReporter } from '../console-reporter'
import { SuiteRun } from '../../suite-run/suite-run'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date(2026, 11, 5),
}
const BROKEN = CheckedAssertion.broken('conversation', 'ending', 'answered', 'stuck')

describe('ConsoleReporter', () => {
  describe('reportRun', () => {
    const CASE = anEvalCase({ id: 'mornington-walk', runs: 2 })

    it("prints a failed run's log", () => {
      const printFn = vi.fn()

      new ConsoleReporter(SUITE_RUN, printFn).reportRun(
        CASE,
        2,
        aRunRecord(),
        new RunFailed([BROKEN]),
      )

      expect(printFn.mock.calls.map((call) => String(call[0]).split('\n')[0])).toEqual([
        '# A group: mornington-walk, run 2 of 2: failed',
      ])
    })

    it('prints nothing for a passing run', () => {
      const printFn = vi.fn()

      new ConsoleReporter(SUITE_RUN, printFn).reportRun(CASE, 1, aRunRecord(), new RunPassed([]))

      expect(printFn).not.toHaveBeenCalled()
    })
  })

  describe('reportCase and reportSuite', () => {
    it('print nothing when a case and the suite end', () => {
      const printFn = vi.fn()
      const reporter = new ConsoleReporter(SUITE_RUN, printFn)

      reporter.reportCase()
      reporter.reportSuite()

      expect(printFn).not.toHaveBeenCalled()
    })
  })

  describe('getResultsPath', () => {
    it('has no path, since nothing is written', () => {
      expect(new ConsoleReporter(SUITE_RUN).getResultsPath()).toBeNull()
    })
  })
})
