import { EvalCase } from '../case/eval-case'
import { CheckedAssertion } from '../check/checked-assertion'
import { RunOutcome } from '../check/run-outcome'
import { VaultDiff } from '../check/vault-diff'
import { GroupTitles } from '../report/group-titles'
import { TextCut } from '../report/text-cut'
import { RunRecord } from '../run/run-record'
import { GivenSection } from './given-section'
import { ModelLabel } from '../suite-run/model-label'
import { SuiteRun } from '../suite-run/suite-run'
import { SpendMarkdown } from '../page/spend-markdown'
import { ModelPrices } from '../spend/model-prices'
import { RunSpend } from '../spend/run-spend'

// One run as Markdown: what was checked, what broke, and what it did to the vault.
export class RunLog {
  constructor(
    private readonly suiteRun: SuiteRun,
    private readonly transcriptKept: boolean,
  ) {}

  // The case as written, intent to when, then every assertion with broken ones first, the vault diff and a link to the transcript.
  build(evalCase: EvalCase, runNumber: number, record: RunRecord, outcome: RunOutcome): string {
    return [
      `# ${GroupTitles.titleOf(evalCase.group)}: ${evalCase.id}, run ${runNumber} of ${evalCase.runs}: ${outcome.kind}`,
      '',
      RunLog.describeRun(this.suiteRun),
      ...RunLog.section('Test intent', [evalCase.testIntent]),
      ...RunLog.section('Rationale', [evalCase.rationale]),
      ...RunLog.section('Given', GivenSection.build(evalCase)),
      ...RunLog.section('When', RunLog.buildWhen(evalCase.utterances)),
      ...RunLog.section('Then', RunLog.buildThen(outcome)),
      ...RunLog.section('Spend', [RunLog.describeSpend(this.suiteRun, record)]),
      ...RunLog.section('Vault diff', RunLog.buildDiff(record)),
      ...RunLog.section('Transcript', [RunLog.describeTranscript(runNumber, this.transcriptKept)]),
    ].join('\n')
  }

  // Several utterances are numbered, in the order they run.
  private static buildWhen(utterances: readonly string[]): string[] {
    if (utterances.length === 1) return [`> ${utterances[0]}`]
    return utterances.map((utterance, at) => `> ${at + 1}. ${utterance}`)
  }

  private static describeSpend(suiteRun: SuiteRun, record: RunRecord): string {
    return SpendMarkdown.describeRun(RunSpend.of(record), ModelPrices.findFor(suiteRun.model))
  }

  private static describeTranscript(runNumber: number, transcriptKept: boolean): string {
    if (!transcriptKept) return 'Not kept: add --report to write it.'
    return `[run-${runNumber}-transcript.md](run-${runNumber}-transcript.md)`
  }

  private static section(heading: string, lines: readonly string[]): string[] {
    return ['', `## ${heading}`, '', ...lines]
  }

  private static buildThen(outcome: RunOutcome): string[] {
    if (outcome.kind === 'errored') return [`Not checked: the run errored: ${outcome.reason}`]
    return RunLog.buildTable(outcome.assertions)
  }

  private static describeRun(suiteRun: SuiteRun): string {
    const changes = suiteRun.uncommittedChanges
      ? 'with uncommitted changes'
      : 'with no uncommitted changes'
    return `Commit ${suiteRun.commit}, ${changes}. Model ${ModelLabel.describe(suiteRun)}.`
  }

  private static buildTable(assertions: readonly CheckedAssertion[]): string[] {
    const ordered = [
      ...assertions.filter((one) => !one.held),
      ...assertions.filter((one) => one.held),
    ]
    return [
      '| Pass | Section | Assertion | Expected | Actual |',
      '| ---- | ------- | --------- | -------- | ------ |',
      ...ordered.map(
        (one) =>
          `| ${one.held ? 'yes' : 'no'} | ${one.section} | ${RunLog.cell(one.assertion)} | ${RunLog.cell(one.expected)} | ${RunLog.cell(one.actual)} |`,
      ),
    ]
  }

  private static cell(text: string): string {
    return TextCut.cut(text).replace(/\|/g, '\\|').replace(/\n/g, '<br>')
  }

  private static buildDiff(record: RunRecord): string[] {
    const patch = VaultDiff.between(record.notesBefore, record.notesAfter).buildPatch()
    if (patch === '') return ['The run changed nothing.']
    return ['```diff', patch.trimEnd(), '```']
  }
}
