import { EvalCase } from '../case/eval-case'
import { CheckedAssertion } from '../check/checked-assertion'
import { RunOutcome } from '../check/run-outcome'
import { VaultDiff } from '../check/vault-diff'
import { RunLogPaths } from '../report/run-log-paths'
import { TextCut } from '../report/text-cut'
import { RunRecord } from '../run/run-record'
import { HtmlText } from './html-text'

// One run inside its case: links to its log and transcript, every assertion, and the vault diff. Open unless it passed.
export class RunSection {
  static build(
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunOutcome,
  ): string {
    const open = outcome.kind === 'passed' ? '' : ' open'
    return [
      `<details class="run ${outcome.kind}"${open}>`,
      `<summary><span class="verdict">${outcome.kind}</span> Run ${runNumber}</summary>`,
      RunSection.buildLinks(evalCase, runNumber),
      '<h4>Then</h4>',
      RunSection.buildThen(outcome),
      '<h4>Vault diff</h4>',
      RunSection.buildDiff(record),
      '</details>',
    ].join('\n')
  }

  private static buildLinks(evalCase: EvalCase, runNumber: number): string {
    const log = HtmlText.escape(RunLogPaths.getLogPath(evalCase, runNumber))
    const transcript = HtmlText.escape(RunLogPaths.getTranscriptPath(evalCase, runNumber))
    return `<p><a href="${log}">Run log</a> <a href="${transcript}">Transcript</a></p>`
  }

  private static buildThen(outcome: RunOutcome): string {
    if (outcome.kind === 'errored') {
      return `<p>Not checked: the run errored: ${HtmlText.escape(outcome.reason)}</p>`
    }
    const ordered = [
      ...outcome.assertions.filter((one) => !one.held),
      ...outcome.assertions.filter((one) => one.held),
    ]
    return [
      '<table>',
      '<tr><th>Pass</th><th>Section</th><th>Assertion</th><th>Expected</th><th>Actual</th></tr>',
      ...ordered.map((one) => RunSection.buildRow(one)),
      '</table>',
    ].join('\n')
  }

  private static buildRow(one: CheckedAssertion): string {
    const cells = [one.held ? 'yes' : 'no', one.section, one.assertion, one.expected, one.actual]
    const tds = cells.map((cell) => `<td>${HtmlText.escape(TextCut.cut(cell))}</td>`).join('')
    return `<tr${one.held ? '' : ' class="broken"'}>${tds}</tr>`
  }

  private static buildDiff(record: RunRecord): string {
    const patch = VaultDiff.between(record.notesBefore, record.notesAfter).buildPatch()
    if (patch === '') return '<p>The run changed nothing.</p>'
    return `<pre class="diff">${HtmlText.escape(patch.trimEnd())}</pre>`
  }
}
