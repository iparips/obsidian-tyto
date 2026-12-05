import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { MistralProvider } from '../../model/providers/mistral-provider'
import { Attempt } from '../../shared/models/outcome'
import { CaseFiles } from './case/case-files'
import { CaseSelection } from './case/case-selection'
import {
  API_KEY_VARIABLE,
  CASE_FILTER_VARIABLE,
  EVAL_MODEL,
  REPORT_VARIABLE,
  RUNS_VARIABLE,
} from './eval-config'
import { CaseRunner } from './run/case-runner'
import { RetryingChatProvider } from './run/retrying-chat-provider'
import { SampleVault } from './run/sample-vault'
import { TurnDriver } from './run/turn-driver'
import { CaseTally } from './report/case-tally'
import { FailureReport } from './report/failure-report'
import { SuiteSummary } from './report/suite-summary'
import { CaseReporter } from './results/case-reporter'
import { ConsoleReporter } from './results/console-reporter'
import { ResultsFolder } from './results/results-folder'
import { SuiteRun } from './results/suite-run'
import { SuiteRunReader } from './results/suite-run-reader'

const PROVIDER = 'mistral'

// Every run costs real model calls, so the suite runs only when started by
// hand, and skips rather than fails without a key (FR16, FR17).
const apiKey = process.env[API_KEY_VARIABLE] ?? ''
if (apiKey === '') console.warn(`${API_KEY_VARIABLE} is not set, so every eval case is skipped.`)

const loaded = <T>(attempt: Attempt<T>): T => {
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const cases = loaded(
  CaseSelection.select(
    loaded(CaseFiles.load()),
    process.env[CASE_FILTER_VARIABLE],
    process.env[RUNS_VARIABLE],
  ),
)
const groups = [...new Set(cases.map((evalCase) => evalCase.group))]

// A run of several cases keeps its folder to compare against; a single case prints, unless --report asks.
const reportWanted = cases.length > 1 || process.env[REPORT_VARIABLE] === '1'

const reporterOf = (suiteRun: SuiteRun): CaseReporter =>
  reportWanted ? ResultsFolder.create(suiteRun) : new ConsoleReporter(suiteRun)

const describeRun = (suiteRun: SuiteRun, reporter: CaseReporter): string => {
  const changes = suiteRun.uncommittedChanges ? ' with uncommitted changes' : ''
  const kept = reporter.getResultsPath() ?? 'printed above, not kept: add --report to write them'
  return `Commit ${suiteRun.commit}${changes}, model ${suiteRun.model}, results ${kept}`
}

const runnerOf = (suiteRun: SuiteRun): CaseRunner => {
  const provider = new RetryingChatProvider(new MistralProvider(apiKey, EVAL_MODEL))
  const transcriptVersion = `${suiteRun.pluginVersion}, eval at ${suiteRun.commit}`
  return new CaseRunner(new TurnDriver(loaded(SampleVault.load()), provider, transcriptVersion))
}

describe.skipIf(apiKey === '')('eval suite', () => {
  const tallies: CaseTally[] = []
  let suiteRun: SuiteRun
  let reporter: CaseReporter
  let runner: CaseRunner

  beforeAll(() => {
    suiteRun = SuiteRunReader.read(PROVIDER, EVAL_MODEL)
    reporter = reporterOf(suiteRun)
    runner = runnerOf(suiteRun)
    console.log(describeRun(suiteRun, reporter))
  })

  afterAll(() => {
    reporter.reportSuite(tallies)
    console.log(`${describeRun(suiteRun, reporter)}\n\n${SuiteSummary.build(tallies)}`)
  })

  groups.forEach((group) =>
    describe(group, () => {
      cases
        .filter((evalCase) => evalCase.group === group)
        .forEach((evalCase) =>
          test.concurrent(evalCase.id, async () => {
            const tally = await runner.runCase(evalCase)
            tallies.push(tally)
            reporter.reportCase(tally)

            expect(tally.getVerdict(), FailureReport.build(tally, reporter.getResultsPath())).toBe(
              'pass',
            )
          }),
        )
    }),
  )
})
