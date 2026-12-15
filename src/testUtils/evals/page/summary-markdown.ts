import { CaseTally } from '../report/case-tally'
import { CaseTotals } from '../report/case-totals'
import { GroupTitles } from '../report/group-titles'
import { TextCut } from '../report/text-cut'
import { ElapsedTime } from '../suite-run/elapsed-time'
import { SuiteRun } from '../suite-run/suite-run'
import { SuiteRunLabel } from '../suite-run/suite-run-label'
import { Seconds } from '../../../session/transcript/models/seconds'
import { StreamMedians } from '../../../session/transcript/models/stream-medians'
import { TokenRate } from '../../../session/transcript/models/token-rate'
import { FailedRunsMarkdown } from './failed-runs-markdown'
import { MarkdownText } from './markdown-text'
import { SpendMarkdown } from './spend-markdown'
import { ModelPrices } from '../spend/model-prices'
import { ModelPrice } from '../eval-config'

// summary.md: the verdicts and every broken assertion as markdown, for a CI job
// summary, which renders markdown on the run's page where report.html is only a download.
export class SummaryMarkdown {
  // finishedAt is null while cases are still running.
  static build(suiteRun: SuiteRun, tallies: readonly CaseTally[], finishedAt: Date | null): string {
    const groups = GroupTitles.sort([...new Set(tallies.map((tally) => tally.evalCase.group))])
    const price = ModelPrices.findFor(suiteRun.model)
    return (
      [
        '# Eval results',
        SummaryMarkdown.describeRun(suiteRun, finishedAt),
        CaseTotals.describe(tallies),
        ...SummaryMarkdown.describeStreamTimes(tallies),
        ...SpendMarkdown.describeTotal(tallies, price),
        ...groups.map((group) => SummaryMarkdown.buildGroup(group, tallies, price)),
        ...FailedRunsMarkdown.build(tallies),
      ].join('\n\n') + '\n'
    )
  }

  private static describeRun(suiteRun: SuiteRun, finishedAt: Date | null): string {
    const finished =
      finishedAt === null
        ? 'Still running'
        : `Finished after ${ElapsedTime.describe(suiteRun.startedAt, finishedAt)}`
    return MarkdownText.escape(`${SuiteRunLabel.describe(suiteRun)} ${finished}.`)
  }

  // Every call of every run, errored ones included, since an errored run's calls
  // still timed the model. Left out where no call streamed.
  private static describeStreamTimes(tallies: readonly CaseTally[]): string[] {
    const calls = tallies.flatMap((tally) =>
      tally.records.flatMap((record) => record.providerCalls),
    )
    const medians = StreamMedians.of(calls)
    const firstAnswer =
      medians.firstAnswerMs === null
        ? []
        : [`first answer ${Seconds.of(medians.firstAnswerMs)} median`]
    const rate =
      medians.outputTokensPerSecond === null
        ? []
        : [`${TokenRate.of(medians.outputTokensPerSecond)} median`]
    const pieces = [...firstAnswer, ...rate]
    if (pieces.length === 0) return []
    return [`Over ${calls.length} call${calls.length === 1 ? '' : 's'}: ${pieces.join(', ')}.`]
  }

  private static buildGroup(
    group: string,
    tallies: readonly CaseTally[],
    price: ModelPrice | null,
  ): string {
    const inGroup = tallies.filter((tally) => tally.evalCase.group === group)
    const rows = inGroup.map((tally) => SummaryMarkdown.buildRow(tally))
    return [
      `## ${GroupTitles.titleOf(group)}`,
      '',
      '| Verdict | Case | Passed | Errored | Issue |',
      '| ------- | ---- | ------ | ------- | ----- |',
      ...rows,
      '',
      SpendMarkdown.buildTable(inGroup, price),
    ].join('\n')
  }

  private static buildRow(tally: CaseTally): string {
    const passed = `${tally.countPassed()}/${tally.countCompleted()}`
    const errored = tally.outcomes.length - tally.countCompleted()
    const issue = MarkdownText.escape(TextCut.cut(tally.getIssue() ?? ''))
    return `| ${tally.getVerdict()} | ${tally.evalCase.id} | ${passed} | ${errored} | ${issue} |`
  }
}
