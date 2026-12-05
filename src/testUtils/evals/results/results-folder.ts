import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { CaseTally } from '../report/case-tally'
import { RunLogPaths } from '../report/run-log-paths'
import { RESULTS_FOLDER } from '../eval-config'
import { CaseReporter } from './case-reporter'
import { ResultsJson } from './results-json'
import { RunLog } from './run-log'
import { SuiteRun } from './suite-run'

// One suite run's folder under the gitignored evals/results: a log and a
// transcript per failed run as each case finishes, and results.json at the end.
export class ResultsFolder implements CaseReporter {
  private constructor(
    private readonly path: string,
    private readonly suiteRun: SuiteRun,
  ) {}

  // evals/results/<timestamp>-<commit>[-dirty]-<model>, named once in beforeAll.
  static create(suiteRun: SuiteRun, root: string = RESULTS_FOLDER): ResultsFolder {
    const stamp = suiteRun.startedAt
      .toISOString()
      .replace(/\.\d+Z$/, 'Z')
      .replace(/:/g, '-')
    const dirty = suiteRun.uncommittedChanges ? '-dirty' : ''
    const path = join(root, `${stamp}-${suiteRun.commit}${dirty}-${suiteRun.model}`)
    mkdirSync(path, { recursive: true })
    return new ResultsFolder(path, suiteRun)
  }

  getResultsPath(): string {
    return this.path
  }

  // Each failed or errored run's log and transcript, under <group>/<case id>, as the case finishes.
  reportCase(tally: CaseTally): void {
    tally.outcomes.forEach((outcome, at) => {
      if (outcome.kind === 'passed') return
      const run = at + 1
      const record = tally.records[at]
      this.write(
        RunLogPaths.getLogPath(tally.evalCase, run),
        RunLog.build(this.suiteRun, tally.evalCase, run, record, outcome, true),
      )
      this.write(RunLogPaths.getTranscriptPath(tally.evalCase, run), record.transcript)
    })
  }

  // The run block, finishedAt stamped now, then each group with its counts and cases.
  reportSuite(tallies: readonly CaseTally[]): void {
    const results = ResultsJson.build(this.suiteRun, tallies, new Date())
    this.write('results.json', `${JSON.stringify(results, null, 2)}\n`)
  }

  private write(relativePath: string, content: string): void {
    const full = join(this.path, relativePath)
    mkdirSync(dirname(full), { recursive: true })
    writeFileSync(full, content)
  }
}
