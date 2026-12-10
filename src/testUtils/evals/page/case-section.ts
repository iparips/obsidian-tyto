import { EvalCase } from '../case/eval-case'
import { CaseTally } from '../report/case-tally'
import { GivenHtml } from './given-html'
import { HtmlText } from './html-text'
import { RunSection } from './run-section'

// One case: its verdict, pass count and issue on the summary line, then the case as its run log reads, then each run. Open unless it passed.
export class CaseSection {
  static build(tally: CaseTally): string {
    const verdict = tally.getVerdict()
    const open = verdict === 'pass' ? '' : ' open'
    return [
      `<details class="case ${verdict}" id="${CaseSection.getAnchor(tally)}"${open}>`,
      CaseSection.buildSummary(tally),
      ...CaseSection.buildCaseText(tally.evalCase),
      '<h3>Runs</h3>',
      ...tally.records.map((record, at) =>
        RunSection.build(tally.evalCase, at + 1, record, tally.outcomes[at]),
      ),
      '</details>',
    ].join('\n')
  }

  // The case as its run log reads: intent, rationale, given and when.
  private static buildCaseText(evalCase: EvalCase): string[] {
    return [
      '<h3>Test intent</h3>',
      `<p>${HtmlText.escape(evalCase.testIntent)}</p>`,
      '<h3>Rationale</h3>',
      `<pre class="rationale">${HtmlText.escape(evalCase.rationale)}</pre>`,
      '<h3>Given</h3>',
      GivenHtml.build(evalCase),
      '<h3>When</h3>',
      CaseSection.buildWhen(evalCase.utterances),
    ]
  }

  // Several utterances are numbered, in the order they run.
  private static buildWhen(utterances: readonly string[]): string {
    if (utterances.length === 1) return `<blockquote>${HtmlText.escape(utterances[0])}</blockquote>`
    const items = utterances.map((utterance) => `<li>${HtmlText.escape(utterance)}</li>`)
    return `<blockquote><ol>${items.join('')}</ol></blockquote>`
  }

  static getAnchor(tally: CaseTally): string {
    return HtmlText.escape(`${tally.evalCase.group}--${tally.evalCase.id}`)
  }

  private static buildSummary(tally: CaseTally): string {
    const issue = tally.getIssue()
    return [
      `<summary><span class="verdict">${tally.getVerdict()}</span>`,
      `<span class="id">${HtmlText.escape(tally.evalCase.id)}</span>`,
      `<span class="rate">${CaseSection.describeRuns(tally)}</span>`,
      issue === null ? '' : `<span class="issue">${HtmlText.escape(issue)}</span>`,
      '</summary>',
    ]
      .filter((part) => part !== '')
      .join(' ')
  }

  // Errored runs leave the pass rate, so they are counted apart.
  private static describeRuns(tally: CaseTally): string {
    const completed = `${tally.countPassed()} of ${tally.countCompleted()} passed`
    const errored = tally.outcomes.length - tally.countCompleted()
    return errored === 0 ? completed : `${completed}, ${errored} errored`
  }
}
