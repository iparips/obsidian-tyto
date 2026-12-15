import { EvalCase } from '../case/eval-case'
import { RunErrored, RunFailed, RunPassed } from '../check/run-outcome'
import { RunRecord } from '../run/run-record'
import { CaseReporter } from './case-reporter'
import { RunLog } from './run-log'
import { SuiteRun } from '../suite-run/suite-run'

// For a single case: each failed run's log printed, nothing written, so a trial run leaves no folder behind.
export class ConsoleReporter implements CaseReporter {
  constructor(
    private readonly suiteRun: SuiteRun,
    private readonly printFn: (text: string) => void = console.log,
  ) {}

  reportRun(
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunPassed | RunFailed | RunErrored,
  ): void {
    if (outcome.kind === 'passed') return
    this.printFn(RunLog.build(this.suiteRun, evalCase, runNumber, record, outcome, false))
  }

  reportCase(): void {}

  reportSuite(): void {}

  getResultsPath(): string | null {
    return null
  }
}
