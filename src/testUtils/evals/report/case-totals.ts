import { CaseTally, CaseVerdictKind } from './case-tally'

// The sentence report.html and summary.md open with.
export class CaseTotals {
  static describe(tallies: readonly CaseTally[]): string {
    const count = (verdict: CaseVerdictKind) =>
      tallies.filter((one) => one.getVerdict() === verdict).length
    const everyRun = tallies.filter((one) => one.hasPassedEveryRun()).length
    return `${count('pass')} of ${tallies.length} cases passed, ${count('fail')} failed, ${count('error')} errored. ${everyRun} passed every run.`
  }
}
