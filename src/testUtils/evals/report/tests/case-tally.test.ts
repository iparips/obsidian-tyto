import { describe, expect, it } from 'vitest'
import { CaseTally } from '../case-tally'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRecordedCall, aRunRecord } from '../../run-record-builder'

const PASSED = new RunPassed([])
const ERRORED = new RunErrored('API responded 429: slow down')
const brokenBefore = (actual: string) =>
  new RunFailed([
    CheckedAssertion.broken('tool_calls', 'before', 'resolve_date before glob_notes', actual),
  ])
const brokenEnding = new RunFailed([
  CheckedAssertion.broken('conversation', 'ending', 'replied', 'exhausted'),
])

const tallyOf = (outcomes: RunOutcome[], passRate = 0.8) =>
  CaseTally.of(anEvalCase({ passRate, runs: outcomes.length }), outcomes, [])

describe('CaseTally', () => {
  describe('getIssue', () => {
    it('names the assertion most failed runs broke, with its count, expected and first actual', () => {
      const tally = tallyOf([
        brokenBefore('glob_notes at call 1'),
        brokenEnding,
        brokenBefore('later'),
        PASSED,
        PASSED,
      ])

      expect(tally.getIssue()).toBe(
        'tool_calls.before broke in 2 of 5 runs: expected resolve_date before glob_notes, got glob_notes at call 1',
      )
    })

    it('names the errored count and first reason when runs only errored', () => {
      expect(tallyOf([ERRORED, ERRORED, PASSED]).getIssue()).toBe(
        '2 of 3 runs errored: API responded 429: slow down',
      )
    })

    it('has no issue for a passing case', () => {
      expect(tallyOf([PASSED, PASSED]).getIssue()).toBeNull()
    })
  })

  describe('getVerdict and getPassRate', () => {
    it('passes when passes over completed runs meet the pass rate', () => {
      expect(tallyOf([PASSED, PASSED, PASSED, PASSED, brokenEnding]).getVerdict()).toBe('pass')
    })

    it('fails below the pass rate', () => {
      expect(tallyOf([PASSED, PASSED, PASSED, brokenEnding, brokenEnding]).getVerdict()).toBe(
        'fail',
      )
    })

    it('leaves an errored run out of the denominator', () => {
      expect(tallyOf([PASSED, PASSED, PASSED, ERRORED]).getPassRate()).toBe(1)
    })

    it('errors when under half the runs completed, whatever the passes', () => {
      expect(tallyOf([PASSED, ERRORED, ERRORED]).getVerdict()).toBe('error')
    })
  })

  describe('hasPassedEveryRun', () => {
    it('holds when every run passed', () => {
      expect(tallyOf([PASSED, PASSED, PASSED, PASSED, PASSED]).hasPassedEveryRun()).toBe(true)
    })

    it('does not hold for a passing case with one failed run', () => {
      expect(tallyOf([PASSED, PASSED, PASSED, PASSED, brokenEnding]).hasPassedEveryRun()).toBe(
        false,
      )
    })

    it('leaves an errored run out, as the pass rate does', () => {
      expect(tallyOf([PASSED, PASSED, PASSED, ERRORED]).hasPassedEveryRun()).toBe(true)
    })

    it('does not hold for an errored case whose completed runs all passed', () => {
      expect(tallyOf([PASSED, ERRORED, ERRORED]).hasPassedEveryRun()).toBe(false)
    })
  })

  describe('getSpend', () => {
    it('builds the spend from its records, errored ones included', () => {
      const records = [
        aRunRecord({ calls: [aRecordedCall('grep_notes')] }),
        aRunRecord({ calls: [aRecordedCall('grep_notes'), aRecordedCall('read_note')] }),
        aRunRecord({ calls: [] }),
      ]
      const tally = CaseTally.of(anEvalCase({ runs: 3 }), [PASSED, PASSED, ERRORED], records)

      expect(tally.getSpend().runs.map((run) => run.toolCalls)).toEqual([1, 2, 0])
    })
  })
})
