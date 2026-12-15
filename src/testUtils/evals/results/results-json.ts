import { EvalCase } from '../case/eval-case'
import { RunErrored, RunFailed } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { GroupTitles } from '../report/group-titles'
import { RunLogPaths } from '../report/run-log-paths'
import { ElapsedTime } from '../suite-run/elapsed-time'
import { SuiteRun } from '../suite-run/suite-run'
import { ModelPrice } from '../eval-config'
import { ModelPrices } from '../spend/model-prices'
import { RunSpend } from '../spend/run-spend'
import { SpendJson } from '../spend/spend-json'

// results.json: the run block, then each group with its cases. Built from
// values alone, so no settings object, and with it no key, can reach the file (NFR2).
export class ResultsJson {
  // finishedAt is null until the last case has finished, so a file cut short says it is.
  static build(suiteRun: SuiteRun, tallies: readonly CaseTally[], finishedAt: Date | null): object {
    const groups = GroupTitles.sort([...new Set(tallies.map((tally) => tally.evalCase.group))])
    const price = ModelPrices.findFor(suiteRun.model)
    const runs = tallies.flatMap((tally) => tally.getSpend().runs)
    return {
      run: {
        ...suiteRun,
        startedAt: suiteRun.startedAt.toISOString(),
        finishedAt: finishedAt?.toISOString() ?? null,
        duration: finishedAt === null ? null : ElapsedTime.describe(suiteRun.startedAt, finishedAt),
        spend: SpendJson.buildRun(RunSpend.total(runs), price),
      },
      groups: groups.map((group) => ResultsJson.buildGroup(group, tallies, price)),
    }
  }

  private static buildGroup(
    group: string,
    tallies: readonly CaseTally[],
    price: ModelPrice | null,
  ): object {
    const inGroup = tallies.filter((tally) => tally.evalCase.group === group)
    const count = (verdict: string) =>
      inGroup.filter((tally) => tally.getVerdict() === verdict).length
    return {
      group,
      title: GroupTitles.titleOf(group),
      passed: count('pass'),
      failed: count('fail'),
      errored: count('error'),
      passedEveryRun: inGroup.filter((tally) => tally.hasPassedEveryRun()).length,
      cases: inGroup.map((tally) => ResultsJson.buildCase(tally, price)),
    }
  }

  private static buildCase(tally: CaseTally, price: ModelPrice | null): object {
    return {
      id: tally.evalCase.id,
      testIntent: tally.evalCase.testIntent,
      rationale: tally.evalCase.rationale,
      verdict: tally.getVerdict(),
      passRate: tally.getPassRate(),
      passedEveryRun: tally.hasPassedEveryRun(),
      threshold: tally.evalCase.passRate,
      issue: tally.getIssue(),
      failedRuns: tally.outcomes.flatMap((outcome, at) =>
        outcome.kind === 'passed'
          ? []
          : [ResultsJson.buildFailedRun(outcome, at + 1, tally.evalCase)],
      ),
      spend: SpendJson.buildCase(tally.getSpend(), price),
    }
  }

  private static buildFailedRun(
    outcome: RunFailed | RunErrored,
    run: number,
    evalCase: EvalCase,
  ): object {
    return {
      run,
      outcome: outcome.kind,
      ...ResultsJson.buildCause(outcome),
      log: RunLogPaths.getLogPath(evalCase, run),
      transcript: RunLogPaths.getTranscriptPath(evalCase, run),
    }
  }

  // An errored run gives its reason; a failed run, the assertions it broke.
  private static buildCause(outcome: RunFailed | RunErrored): object {
    if (outcome.kind === 'errored') return { reason: outcome.reason }
    return {
      failed: outcome.getBroken().map(({ section, assertion, expected, actual }) => ({
        section,
        assertion,
        expected,
        actual,
      })),
    }
  }
}
