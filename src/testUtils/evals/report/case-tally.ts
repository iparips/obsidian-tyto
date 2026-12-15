import { EvalCase } from '../case/eval-case'
import { CheckedAssertion } from '../check/checked-assertion'
import { RunErrored, RunFailed, RunOutcome } from '../check/run-outcome'
import { RunRecord } from '../run/run-record'
import { CaseSpend } from '../spend/case-spend'

export type CaseVerdictKind = 'pass' | 'fail' | 'error'

// A case's runs, judged together against its threshold.
export class CaseTally {
  private constructor(
    readonly evalCase: EvalCase,
    readonly outcomes: readonly RunOutcome[],
    readonly records: readonly RunRecord[],
  ) {}

  static of(
    evalCase: EvalCase,
    outcomes: readonly RunOutcome[],
    records: readonly RunRecord[],
  ): CaseTally {
    return new CaseTally(evalCase, outcomes, records)
  }

  getVerdict(): CaseVerdictKind {
    if (this.countCompleted() * 2 < this.outcomes.length) return 'error'
    return this.getPassRate() >= this.evalCase.passRate ? 'pass' : 'fail'
  }

  // Errored runs leave the denominator.
  getPassRate(): number {
    const completed = this.countCompleted()
    return completed === 0 ? 0 : this.countPassed() / completed
  }

  // pass^k: a passing case whose every completed run passed, so one bad run in
  // five shows. Errored runs leave it as they leave the pass rate.
  hasPassedEveryRun(): boolean {
    return this.getVerdict() === 'pass' && this.countPassed() === this.countCompleted()
  }

  countPassed(): number {
    return this.outcomes.filter((outcome) => outcome.kind === 'passed').length
  }

  countCompleted(): number {
    return this.outcomes.filter((outcome) => outcome.kind !== 'errored').length
  }

  getSpend(): CaseSpend {
    return CaseSpend.of(this.records)
  }

  // The assertion most failed runs broke, or the errored count; null for a passing case.
  getIssue(): string | null {
    const verdict = this.getVerdict()
    if (verdict === 'pass') return null
    if (verdict === 'error') return this.describeErrors()
    return this.describeMostBroken()
  }

  private describeErrors(): string {
    const errored = this.outcomes.filter(
      (outcome): outcome is RunErrored => outcome.kind === 'errored',
    )
    return `${errored.length} of ${this.outcomes.length} runs errored: ${errored[0].reason}`
  }

  private describeMostBroken(): string {
    const mostBroken = [...this.groupBrokenByKey().values()].sort(
      (left, right) => right.length - left.length,
    )[0]
    const first = mostBroken[0]
    return (
      `${first.section}.${first.assertion} broke in ${mostBroken.length} of ${this.outcomes.length} runs: ` +
      `expected ${first.expected}, got ${first.actual}`
    )
  }

  // Each run's broken assertions by key, once per run, in run order.
  private groupBrokenByKey(): Map<string, CheckedAssertion[]> {
    const byKey = new Map<string, CheckedAssertion[]>()
    this.outcomes
      .filter((outcome): outcome is RunFailed => outcome.kind === 'failed')
      .forEach((outcome) => {
        const perRun = new Map(
          outcome.getBroken().map((assertion) => [assertion.getKey(), assertion]),
        )
        perRun.forEach((assertion, key) => byKey.set(key, [...(byKey.get(key) ?? []), assertion]))
      })
    return byKey
  }
}
