import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { MistralProvider } from '../../model/providers/mistral-provider'
import { Attempt } from '../../shared/models/outcome'
import { CaseFiles } from './case/case-files'
import { CaseSelection } from './case/case-selection'
import {
  API_KEY_VARIABLE,
  CASE_FILTER_VARIABLE,
  EVAL_MODEL,
  EVAL_REASONING_EFFORT,
  MODEL_VARIABLE,
  REASONING_VARIABLE,
  REPORT_VARIABLE,
  RUN_TIMEOUT_MS,
  RUNS_VARIABLE,
} from './eval-config'
import { CaseRunner } from './run/case-runner'
import { AccountFailureBreaker } from './provider/account-failure-breaker'
import { RetryingChatProvider } from './provider/retrying-chat-provider'
import { SampleVault } from './vault/sample-vault'
import { TurnDriver } from './run/turn-driver'
import { CaseTally } from './report/case-tally'
import { FailureReport } from './report/failure-report'
import { SuiteSummary } from './report/suite-summary'
import { CaseReporter } from './results/case-reporter'
import { ConsoleReporter } from './results/console-reporter'
import { ResultsFolder } from './results/results-folder'
import { SuiteRun } from './suite-run/suite-run'
import { SuiteRunReader } from './suite-run/suite-run-reader'
import { ModelLabel } from './suite-run/model-label'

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
// Empty counts as unset, so a CI input left blank keeps the pinned model and effort.
const model = process.env[MODEL_VARIABLE]?.trim() || EVAL_MODEL
const reasoningEffort = process.env[REASONING_VARIABLE]?.trim() || EVAL_REASONING_EFFORT

const groups = [...new Set(cases.map((evalCase) => evalCase.group))]

// A run of several cases keeps its folder to compare against; a single case prints, unless --report asks.
const reportWanted = cases.length > 1 || process.env[REPORT_VARIABLE] === '1'

const reporterOf = (suiteRun: SuiteRun): CaseReporter =>
  reportWanted ? ResultsFolder.create(suiteRun) : new ConsoleReporter(suiteRun)

const describeRun = (suiteRun: SuiteRun, reporter: CaseReporter): string => {
  const changes = suiteRun.uncommittedChanges ? ' with uncommitted changes' : ''
  const path = reporter.getResultsPath()
  const kept =
    path === null ? 'printed above, not kept: add --report to write them' : `${path}/report.html`
  return `Commit ${suiteRun.commit}${changes}, model ${ModelLabel.describe(suiteRun)}, results ${kept}`
}

// Shared by every case, so spent credit stops the whole suite calling the provider.
const breaker = new AccountFailureBreaker(
  new RetryingChatProvider(new MistralProvider(apiKey, model, reasoningEffort)),
)

const runnerOf = (suiteRun: SuiteRun, reporter: CaseReporter): CaseRunner => {
  const transcriptVersion = `${suiteRun.pluginVersion}, eval at ${suiteRun.commit}`
  const driver = new TurnDriver(
    loaded(SampleVault.load()),
    breaker,
    transcriptVersion,
    RUN_TIMEOUT_MS,
    model,
    reasoningEffort,
  )
  return new CaseRunner(driver, reporter)
}

describe.skipIf(apiKey === '')('eval suite', () => {
  const tallies: CaseTally[] = []
  let suiteRun: SuiteRun
  let reporter: CaseReporter
  let runner: CaseRunner

  beforeAll(() => {
    suiteRun = SuiteRunReader.read(PROVIDER, model, reasoningEffort)
    reporter = reporterOf(suiteRun)
    runner = runnerOf(suiteRun, reporter)
    console.log(describeRun(suiteRun, reporter))
  })

  afterAll(() => {
    reporter.reportSuite()
    const stopped = breaker.getStopReason()
    const summary = `${describeRun(suiteRun, reporter)}\n\n${SuiteSummary.build(tallies)}`
    console.log(stopped === null ? summary : `${summary}\n\nThe suite ${stopped}.`)
  })

  groups.forEach((group) =>
    describe(group, () => {
      cases
        .filter((evalCase) => evalCase.group === group)
        .forEach((evalCase) =>
          test.concurrent(evalCase.id, async () => {
            const tally = await runner.runCase(evalCase)
            tallies.push(tally)

            expect(tally.getVerdict(), FailureReport.build(tally, reporter.getResultsPath())).toBe(
              'pass',
            )
          }),
        )
    }),
  )
})
