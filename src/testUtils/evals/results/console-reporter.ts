import { CaseTally } from '../report/case-tally'
import { CaseReporter } from './case-reporter'
import { RunLog } from './run-log'
import { SuiteRun } from './suite-run'

// For a single case: each failed run's log printed, nothing written, so a trial run leaves no folder behind.
export class ConsoleReporter implements CaseReporter {
  constructor(
    private readonly suiteRun: SuiteRun,
    private readonly printFn: (text: string) => void = console.log,
  ) {}

  reportCase(tally: CaseTally): void {
    tally.outcomes.forEach((outcome, at) => {
      if (outcome.kind === 'passed') return
      this.printFn(
        RunLog.build(this.suiteRun, tally.evalCase, at + 1, tally.records[at], outcome, false),
      )
    })
  }

  reportSuite(): void {}

  getResultsPath(): string | null {
    return null
  }
}
