import { describe, expect, it } from 'vitest'
import { ResultsJson } from '../results-json'
import { SuiteRun } from '../../suite-run/suite-run'
import { CaseTally } from '../../report/case-tally'
import { RunErrored, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date('2026-12-05T00:23:25Z'),
}

interface WrittenCase {
  failedRuns: unknown
}

const readFailedRuns = (results: object): unknown => {
  const { groups } = results as { groups: { cases: WrittenCase[] }[] }
  return groups[0].cases[0].failedRuns
}

describe('ResultsJson', () => {
  describe('build', () => {
    describe('a case with an errored run', () => {
      it("writes the run's number, outcome, reason, log and transcript paths in failedRuns", () => {
        const evalCase = anEvalCase({ id: 'mornington-walk', group: 'questions-about-my-notes' })
        const tally = CaseTally.of(
          evalCase,
          [new RunPassed([]), new RunErrored('API responded 429: slow down')],
          [aRunRecord(), aRunRecord()],
        )

        const results = ResultsJson.build(SUITE_RUN, [tally], null)

        expect(readFailedRuns(results)).toEqual([
          {
            run: 2,
            outcome: 'errored',
            reason: 'API responded 429: slow down',
            log: 'questions-about-my-notes/mornington-walk/run-2.md',
            transcript: 'questions-about-my-notes/mornington-walk/run-2-transcript.md',
          },
        ])
      })
    })
  })
})
