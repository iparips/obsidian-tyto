import { CheckedAssertion } from '../check/checked-assertion'
import { RunOutcome } from '../check/run-outcome'
import { CaseTally } from '../report/case-tally'
import { TextCut } from '../report/text-cut'
import { MarkdownText } from './markdown-text'

export class FailedRunsMarkdown {
  // A heading per case that did not pass, then a line per run that did not.
  static build(tallies: readonly CaseTally[]): string[] {
    const needing = tallies.filter((tally) => tally.getVerdict() !== 'pass')
    if (needing.length === 0) return []
    return [
      '## Failed runs',
      ...needing.map((tally) =>
        [
          `### ${tally.evalCase.group}/${tally.evalCase.id}`,
          '',
          ...tally.outcomes.flatMap((outcome, at) =>
            FailedRunsMarkdown.describeFailedRun(outcome, at + 1),
          ),
        ].join('\n'),
      ),
    ]
  }

  private static describeFailedRun(outcome: RunOutcome, runNumber: number): string[] {
    if (outcome.kind === 'passed') return []
    if (outcome.kind === 'errored')
      return [`- Run ${runNumber} errored: ${MarkdownText.escape(outcome.reason)}`]
    return outcome
      .getBroken()
      .map((assertion) => `- Run ${runNumber}: ${FailedRunsMarkdown.describeBroken(assertion)}`)
  }

  private static describeBroken(assertion: CheckedAssertion): string {
    return MarkdownText.escape(
      `${assertion.section}.${assertion.assertion}: expected ${assertion.expected}, got ${TextCut.cut(assertion.actual)}`,
    )
  }
}
