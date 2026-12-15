import { EvalCase } from '../case/eval-case'
import { RunErrored, RunFailed, RunPassed } from '../check/run-outcome'
import { RunRecord } from '../run/run-record'
import { CaseReporter } from './case-reporter'
import { RunLog } from './run-log'
import { SuiteRun } from '../suite-run/suite-run'

// For a single case: each failed run's log printed, nothing written, so a trial run leaves no folder behind.
export class ConsoleReporter implements CaseReporter {
  private readonly runLog: RunLog

  constructor(
    suiteRun: SuiteRun,
    private readonly printFn: (text: string) => void = console.log,
  ) {
    this.runLog = new RunLog(suiteRun, false)
  }

  reportRun(
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunPassed | RunFailed | RunErrored,
  ): void {
    if (outcome.kind === 'passed') return
    this.printFn(this.runLog.build(evalCase, runNumber, record, outcome))
  }

  reportCase(): void {}

  reportSuite(): void {}

  getResultsPath(): string | null {
    return null
  }
}
