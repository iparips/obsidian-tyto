import { EvalCase } from '../case/eval-case'
import { RunErrored, RunFailed, RunPassed } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { RunRecord } from '../run/run-record'

// Where a suite run's results go: a results folder for several cases or --report,
// else the console. Each call lands as soon as its run or case ends, so a suite
// stopped part way keeps everything finished before it.
export interface CaseReporter {
  reportRun(
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunPassed | RunFailed | RunErrored,
  ): void
  reportCase(tally: CaseTally): void
  // Once every case has finished.
  reportSuite(): void
  // Null when nothing is written to disk.
  getResultsPath(): string | null
}
