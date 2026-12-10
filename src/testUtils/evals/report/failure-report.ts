import { CheckedAssertion } from '../check/checked-assertion'
import { RunOutcome } from '../check/run-outcome'
import { CaseTally } from './case-tally'
import { RunLogPaths } from './run-log-paths'
import { TextCut } from './text-cut'

// What Vitest prints for a failing case: enough to see what went wrong without
// opening the logs, and where the logs are when they were written.
export class FailureReport {
  // Empty for a passing case.
  static build(tally: CaseTally, resultsPath: string | null): string {
    if (tally.getVerdict() === 'pass') return ''
    const evalCase = tally.evalCase
    return [
      `${evalCase.group}/${evalCase.id}: ${evalCase.testIntent}`,
      'Rationale:',
      ...evalCase.rationale.split('\n').map((line) => `  ${line}`),
      ...FailureReport.describeUtterances(evalCase.utterances),
      FailureReport.describeTally(tally),
      `Issue: ${tally.getIssue()}`,
      ...tally.outcomes.flatMap((outcome, at) =>
        FailureReport.describeRun(tally, outcome, at + 1, resultsPath),
      ),
    ].join('\n')
  }

  // Several utterances are numbered, in the order they run.
  private static describeUtterances(utterances: readonly string[]): string[] {
    if (utterances.length === 1) return [`Utterance: ${utterances[0]}`]
    return ['Utterances:', ...utterances.map((utterance, at) => `  ${at + 1}. ${utterance}`)]
  }

  private static describeTally(tally: CaseTally): string {
    const errored = tally.outcomes.length - tally.countCompleted()
    return `${tally.getVerdict()}: ${tally.countPassed()} of ${tally.countCompleted()} completed runs passed, threshold ${tally.evalCase.passRate}, ${errored} errored`
  }

  private static describeRun(
    tally: CaseTally,
    outcome: RunOutcome,
    runNumber: number,
    resultsPath: string | null,
  ): string[] {
    if (outcome.kind === 'passed') return []
    const lines =
      outcome.kind === 'errored'
        ? [`  errored: ${outcome.reason}`]
        : outcome.getBroken().map(FailureReport.describeBroken)
    return [
      `Run ${runNumber}: ${outcome.kind}`,
      ...lines,
      ...FailureReport.locate(tally, runNumber, resultsPath),
    ]
  }

  // Null when the logs went to the console rather than a folder.
  private static locate(tally: CaseTally, runNumber: number, resultsPath: string | null): string[] {
    if (resultsPath === null) return []
    return [
      `  log: ${resultsPath}/${RunLogPaths.getLogPath(tally.evalCase, runNumber)}`,
      `  transcript: ${resultsPath}/${RunLogPaths.getTranscriptPath(tally.evalCase, runNumber)}`,
    ]
  }

  private static describeBroken(assertion: CheckedAssertion): string {
    return `  ${assertion.section}.${assertion.assertion}: expected ${assertion.expected}, got ${TextCut.cut(assertion.actual)}`
  }
}
