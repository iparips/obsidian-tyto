import { CaseTally } from '../report/case-tally'
import { GroupTitles } from '../report/group-titles'
import { ElapsedTime } from '../suite-run/elapsed-time'
import { ModelLabel } from '../suite-run/model-label'
import { SuiteRun } from '../suite-run/suite-run'
import { CaseSection } from './case-section'
import { HtmlText } from './html-text'
import { REPORT_STYLE } from './report-style'

// report.html: every case at a glance, grouped, with the ones needing a look linked at the top.
export class ReportPage {
  // finishedAt is null while cases are still running.
  static build(suiteRun: SuiteRun, tallies: readonly CaseTally[], finishedAt: Date | null): string {
    return [
      '<!DOCTYPE html>',
      '<html lang="en-AU"><head><meta charset="utf-8">',
      `<title>Evals ${HtmlText.escape(suiteRun.commit)} ${HtmlText.escape(suiteRun.model)}</title>`,
      `<style>${REPORT_STYLE}</style></head><body>`,
      '<h1>Eval results</h1>',
      `<p class="meta">${ReportPage.describeRun(suiteRun, finishedAt)}</p>`,
      `<p>${ReportPage.describeTotals(tallies)}</p>`,
      ReportPage.buildNeedsALook(tallies),
      ...ReportPage.buildGroups(tallies),
      '</body></html>',
      '',
    ].join('\n')
  }

  private static describeRun(suiteRun: SuiteRun, finishedAt: Date | null): string {
    const changes = suiteRun.uncommittedChanges ? ', with uncommitted changes' : ''
    const finished =
      finishedAt === null
        ? 'still running'
        : `finished ${finishedAt.toISOString()}, after ${ElapsedTime.describe(suiteRun.startedAt, finishedAt)}`
    return HtmlText.escape(
      `Commit ${suiteRun.commit}${changes}. Model ${ModelLabel.describe(suiteRun)}. Plugin ${suiteRun.pluginVersion}. ` +
        `Started ${suiteRun.startedAt.toISOString()}, ${finished}.`,
    )
  }

  private static describeTotals(tallies: readonly CaseTally[]): string {
    const count = (verdict: string) => tallies.filter((one) => one.getVerdict() === verdict).length
    const everyRun = tallies.filter((one) => one.hasPassedEveryRun()).length
    return `${count('pass')} of ${tallies.length} cases passed, ${count('fail')} failed, ${count('error')} errored. ${everyRun} passed every run.`
  }

  private static buildNeedsALook(tallies: readonly CaseTally[]): string {
    const needing = tallies.filter((tally) => tally.getVerdict() !== 'pass')
    if (needing.length === 0) return ''
    const items = needing.map(
      (tally) =>
        `<li><a href="#${CaseSection.getAnchor(tally)}">${HtmlText.escape(tally.evalCase.id)}</a>: ${HtmlText.escape(tally.getIssue() ?? '')}</li>`,
    )
    return ['<h2>Needs a look</h2>', '<ul>', ...items, '</ul>'].join('\n')
  }

  private static buildGroups(tallies: readonly CaseTally[]): string[] {
    const groups = GroupTitles.sort([...new Set(tallies.map((tally) => tally.evalCase.group))])
    return groups.flatMap((group) => [
      `<h2>${HtmlText.escape(GroupTitles.titleOf(group))}</h2>`,
      ...tallies
        .filter((tally) => tally.evalCase.group === group)
        .map((tally) => CaseSection.build(tally)),
    ])
  }
}
