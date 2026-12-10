import { CaseTally } from './case-tally'
import { GroupTitles } from './group-titles'

// The console's last word on a suite run: a block per group, a line per case.
export class SuiteSummary {
  static build(tallies: readonly CaseTally[]): string {
    const groups = GroupTitles.sort([...new Set(tallies.map((tally) => tally.evalCase.group))])
    return groups.flatMap((group) => SuiteSummary.buildGroup(group, tallies)).join('\n')
  }

  private static buildGroup(group: string, tallies: readonly CaseTally[]): string[] {
    const inGroup = tallies.filter((tally) => tally.evalCase.group === group)
    const passed = inGroup.filter((tally) => tally.getVerdict() === 'pass').length
    const everyRun = inGroup.filter((tally) => tally.hasPassedEveryRun()).length
    return [
      `${GroupTitles.titleOf(group)}: ${passed} of ${inGroup.length} passed, ${everyRun} every run`,
      ...inGroup.map((tally) => SuiteSummary.buildLine(tally)),
    ]
  }

  private static buildLine(tally: CaseTally): string {
    const verdict = tally.getVerdict()
    const count =
      verdict === 'error'
        ? `${tally.outcomes.length - tally.countCompleted()} of ${tally.outcomes.length} errored`
        : `${tally.countPassed()}/${tally.countCompleted()}`
    const issue = verdict === 'fail' ? `  ${tally.getIssue()}` : ''
    return `  ${verdict.padEnd(5)} ${tally.evalCase.id.padEnd(24)} ${count}${issue}`
  }
}
