import { EvalCase } from '../case/eval-case'
import { CaseChecker } from '../check/case-checker'
import { RunOutcome } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { RunRecord } from './run-record'
import { TurnDriver } from './turn-driver'
import { CaseReporter } from '../results/case-reporter'

export class CaseRunner {
  constructor(
    private driver: TurnDriver,
    private reporter: CaseReporter,
  ) {}

  // Runs one after another, each reported as it ends, so a case's runs never compete with each other for the rate limit.
  async runCase(evalCase: EvalCase): Promise<CaseTally> {
    const records: RunRecord[] = []
    const outcomes: RunOutcome[] = []
    // eslint-disable-next-line no-restricted-syntax -- Runs await one after another; forEach would start them together
    for (let run = 0; run < evalCase.runs; run++) {
      const record = await this.driver.drive(evalCase)
      const outcome = CaseChecker.check(evalCase, record)
      this.reporter.reportRun(evalCase, run + 1, record, outcome)
      records.push(record)
      outcomes.push(outcome)
    }
    const tally = CaseTally.of(evalCase, outcomes, records)
    this.reporter.reportCase(tally)
    return tally
  }
}
