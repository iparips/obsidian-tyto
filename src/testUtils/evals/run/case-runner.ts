import { EvalCase } from '../case/eval-case'
import { CaseChecker } from '../check/case-checker'
import { RunOutcome } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { RunRecord } from './run-record'
import { TurnDriver } from './turn-driver'

export class CaseRunner {
  constructor(private driver: TurnDriver) {}

  // Runs one after another, so a case's runs never compete with each other for the rate limit.
  async runCase(evalCase: EvalCase): Promise<CaseTally> {
    const records: RunRecord[] = []
    const outcomes: RunOutcome[] = []
    for (let run = 0; run < evalCase.runs; run++) {
      const record = await this.driver.drive(evalCase)
      records.push(record)
      outcomes.push(CaseChecker.check(evalCase, record))
    }
    return CaseTally.of(evalCase, outcomes, records)
  }
}
