import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { EvalCase } from '../case/eval-case'
import { RunErrored, RunFailed, RunPassed } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { RunRecord } from '../run/run-record'
import { RunLogPaths } from '../report/run-log-paths'
import { RESULTS_FOLDER } from '../eval-config'
import { CaseReporter } from './case-reporter'
import { ResultsJson } from './results-json'
import { ReportPage } from '../page/report-page'
import { SummaryMarkdown } from '../page/summary-markdown'
import { RunLog } from './run-log'
import { ModelLabel } from '../suite-run/model-label'
import { SuiteRun } from '../suite-run/suite-run'

// One suite run's folder under the gitignored evals/results: a log and a
// transcript per run as it ends, and results.json, report.html and summary.md after every case.
export class ResultsFolder implements CaseReporter {
  private readonly tallies: CaseTally[] = []

  private constructor(
    private readonly path: string,
    private readonly suiteRun: SuiteRun,
    private readonly runLog: RunLog,
  ) {}

  // evals/results/<timestamp>-<commit>[-dirty]-<model>, named once in beforeAll.
  static create(suiteRun: SuiteRun, root: string = RESULTS_FOLDER): ResultsFolder {
    const stamp = suiteRun.startedAt
      .toISOString()
      .replace(/\.\d+Z$/, 'Z')
      .replace(/:/g, '-')
    const dirty = suiteRun.uncommittedChanges ? '-dirty' : ''
    const path = join(
      root,
      `${stamp}-${suiteRun.commit}${dirty}-${ModelLabel.describeForPath(suiteRun)}`,
    )
    mkdirSync(path, { recursive: true })
    return new ResultsFolder(path, suiteRun, new RunLog(suiteRun, true))
  }

  getResultsPath(): string {
    return this.path
  }

  // Every run's log and transcript, under <group>/<case id>, as the run ends.
  reportRun(
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunPassed | RunFailed | RunErrored,
  ): void {
    this.write(
      RunLogPaths.getLogPath(evalCase, runNumber),
      this.runLog.build(evalCase, runNumber, record, outcome),
    )
    this.write(RunLogPaths.getTranscriptPath(evalCase, runNumber), record.transcript)
  }

  // results.json and report.html rewritten with every case so far, finishedAt still null.
  reportCase(tally: CaseTally): void {
    this.tallies.push(tally)
    this.writeResults(null)
  }

  // results.json and report.html once more, finishedAt stamped now.
  reportSuite(): void {
    this.writeResults(new Date())
  }

  private writeResults(finishedAt: Date | null): void {
    const results = ResultsJson.build(this.suiteRun, this.tallies, finishedAt)
    this.write('results.json', `${JSON.stringify(results, null, 2)}\n`)
    this.write('report.html', ReportPage.build(this.suiteRun, this.tallies, finishedAt))
    this.write('summary.md', SummaryMarkdown.build(this.suiteRun, this.tallies, finishedAt))
  }

  private write(relativePath: string, content: string): void {
    const full = join(this.path, relativePath)
    mkdirSync(dirname(full), { recursive: true })
    writeFileSync(full, content)
  }
}
