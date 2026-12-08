import { CheckedAssertion } from '../check/checked-assertion'
import { RunOutcome } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { GroupTitles } from '../report/group-titles'
import { TextCut } from '../report/text-cut'
import { ElapsedTime } from '../results/elapsed-time'
import { ModelLabel } from '../results/model-label'
import { SuiteRun } from '../results/suite-run'
import { Seconds } from '../../../session/transcript/models/seconds'
import { StreamMedians } from '../../../session/transcript/models/stream-medians'
import { TokenRate } from '../../../session/transcript/models/token-rate'

// summary.md: the verdicts and every broken assertion as markdown, for a CI job
// summary, which renders markdown on the run's page where report.html is only a download.
export class SummaryMarkdown {
  // finishedAt is null while cases are still running.
  static build(suiteRun: SuiteRun, tallies: readonly CaseTally[], finishedAt: Date | null): string {
    const groups = GroupTitles.sort([...new Set(tallies.map((tally) => tally.evalCase.group))])
    return (
      [
        '# Eval results',
        SummaryMarkdown.describeRun(suiteRun, finishedAt),
        SummaryMarkdown.describeTotals(tallies),
        ...SummaryMarkdown.describeStreamTimes(tallies),
        ...groups.map((group) => SummaryMarkdown.buildGroup(group, tallies)),
        ...SummaryMarkdown.buildFailedRuns(tallies),
      ].join('\n\n') + '\n'
    )
  }

  private static describeRun(suiteRun: SuiteRun, finishedAt: Date | null): string {
    const changes = suiteRun.uncommittedChanges ? ', with uncommitted changes' : ''
    const finished =
      finishedAt === null
        ? 'Still running'
        : `Finished after ${ElapsedTime.describe(suiteRun.startedAt, finishedAt)}`
    return SummaryMarkdown.escape(
      `Commit ${suiteRun.commit}${changes}. Model ${ModelLabel.describe(suiteRun)}. Plugin ${suiteRun.pluginVersion}. ${finished}.`,
    )
  }

  private static describeTotals(tallies: readonly CaseTally[]): string {
    const count = (verdict: string) => tallies.filter((one) => one.getVerdict() === verdict).length
    return `${count('pass')} of ${tallies.length} cases passed, ${count('fail')} failed, ${count('error')} errored.`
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

  private static buildGroup(group: string, tallies: readonly CaseTally[]): string {
    const rows = tallies
      .filter((tally) => tally.evalCase.group === group)
      .map((tally) => SummaryMarkdown.buildRow(tally))
    return [
      `## ${GroupTitles.titleOf(group)}`,
      '',
      '| Verdict | Case | Passed | Errored | Issue |',
      '| ------- | ---- | ------ | ------- | ----- |',
      ...rows,
    ].join('\n')
  }

  private static buildRow(tally: CaseTally): string {
    const passed = `${tally.countPassed()}/${tally.countCompleted()}`
    const errored = tally.outcomes.length - tally.countCompleted()
    const issue = SummaryMarkdown.escape(TextCut.cut(tally.getIssue() ?? ''))
    return `| ${tally.getVerdict()} | ${tally.evalCase.id} | ${passed} | ${errored} | ${issue} |`
  }

  // A heading per case that did not pass, then a line per run that did not.
  private static buildFailedRuns(tallies: readonly CaseTally[]): string[] {
    const needing = tallies.filter((tally) => tally.getVerdict() !== 'pass')
    if (needing.length === 0) return []
    return [
      '## Failed runs',
      ...needing.map((tally) =>
        [
          `### ${tally.evalCase.group}/${tally.evalCase.id}`,
          '',
          ...tally.outcomes.flatMap((outcome, at) =>
            SummaryMarkdown.describeFailedRun(outcome, at + 1),
          ),
        ].join('\n'),
      ),
    ]
  }

  private static describeFailedRun(outcome: RunOutcome, runNumber: number): string[] {
    if (outcome.kind === 'passed') return []
    if (outcome.kind === 'errored')
      return [`- Run ${runNumber} errored: ${SummaryMarkdown.escape(outcome.reason)}`]
    return outcome
      .getBroken()
      .map((assertion) => `- Run ${runNumber}: ${SummaryMarkdown.describeBroken(assertion)}`)
  }

  private static describeBroken(assertion: CheckedAssertion): string {
    return SummaryMarkdown.escape(
      `${assertion.section}.${assertion.assertion}: expected ${assertion.expected}, got ${TextCut.cut(assertion.actual)}`,
    )
  }

  // Safe inside a table cell or a list item: a note's text carries pipes, angle brackets and newlines.
  private static escape(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/\|/g, '\\|')
      .replace(/\r?\n/g, '<br>')
  }
}
