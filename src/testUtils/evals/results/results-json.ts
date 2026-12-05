import { CaseTally } from '../report/case-tally'
import { GroupTitles } from '../report/group-titles'
import { RunLogPaths } from '../report/run-log-paths'
import { ElapsedTime } from './elapsed-time'
import { SuiteRun } from './suite-run'

// results.json: the run block, then each group with its cases. Built from
// values alone, so no settings object, and with it no key, can reach the file (NFR2).
export class ResultsJson {
  // finishedAt is null until the last case has finished, so a file cut short says it is.
  static build(suiteRun: SuiteRun, tallies: readonly CaseTally[], finishedAt: Date | null): object {
    const groups = GroupTitles.sort([...new Set(tallies.map((tally) => tally.evalCase.group))])
    return {
      run: {
        ...suiteRun,
        startedAt: suiteRun.startedAt.toISOString(),
        finishedAt: finishedAt?.toISOString() ?? null,
        duration: finishedAt === null ? null : ElapsedTime.describe(suiteRun.startedAt, finishedAt),
      },
      groups: groups.map((group) => ResultsJson.buildGroup(group, tallies)),
    }
  }

  private static buildGroup(group: string, tallies: readonly CaseTally[]): object {
    const inGroup = tallies.filter((tally) => tally.evalCase.group === group)
    const count = (verdict: string) =>
      inGroup.filter((tally) => tally.getVerdict() === verdict).length
    return {
      group,
      title: GroupTitles.titleOf(group),
      passed: count('pass'),
      failed: count('fail'),
      errored: count('error'),
      cases: inGroup.map((tally) => ResultsJson.buildCase(tally)),
    }
  }

  private static buildCase(tally: CaseTally): object {
    return {
      id: tally.evalCase.id,
      testIntent: tally.evalCase.testIntent,
      rationale: tally.evalCase.rationale,
      verdict: tally.getVerdict(),
      passRate: tally.getPassRate(),
      threshold: tally.evalCase.passRate,
      issue: tally.getIssue(),
      failedRuns: tally.outcomes.flatMap((outcome, at) => {
        if (outcome.kind === 'passed') return []
        const run = at + 1
        return [
          {
            run,
            outcome: outcome.kind,
            ...(outcome.kind === 'errored'
              ? { reason: outcome.reason }
              : {
                  failed: outcome.getBroken().map(({ section, assertion, expected, actual }) => ({
                    section,
                    assertion,
                    expected,
                    actual,
                  })),
                }),
            log: RunLogPaths.getLogPath(tally.evalCase, run),
            transcript: RunLogPaths.getTranscriptPath(tally.evalCase, run),
          },
        ]
      }),
    }
  }
}
