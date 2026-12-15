import { describe, expect, it } from 'vitest'
import { ReportPage } from '../report-page'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { CaseTally } from '../../report/case-tally'
import { SuiteRun } from '../../suite-run/suite-run'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date('2026-12-05T00:23:25Z'),
}
const BROKEN = CheckedAssertion.broken('conversation', 'answer.contains', 'Saltmarsh', 'Kestrel')

const tallyOf = (id: string, group: string, outcome: RunPassed | RunFailed) =>
  CaseTally.of(anEvalCase({ id, group, runs: 1 }), [outcome], [aRunRecord()])

const PASSING = tallyOf('shopping-oat-milk', 'working-with-lists', new RunPassed([]))
const FAILING = tallyOf('mornington-walk', 'questions-about-my-notes', new RunFailed([BROKEN]))

const linesOf = (html: string, prefix: string) =>
  html.split('\n').filter((line) => line.startsWith(prefix))

describe('ReportPage', () => {
  describe('build', () => {
    it('says the suite is still running before the last case finishes', () => {
      const html = ReportPage.build(SUITE_RUN, [PASSING], null)

      expect(linesOf(html, '<p class="meta">')).toEqual([
        '<p class="meta">Commit abc1234. Model mistral-medium-latest. Plugin 0.5.6. Started 2026-12-05T00:23:25.000Z, still running.</p>',
      ])
    })

    it('stamps the finish and how long the suite took once every case has finished', () => {
      const html = ReportPage.build(SUITE_RUN, [PASSING], new Date('2026-12-05T00:40:00Z'))

      expect(html).toContain(
        'Started 2026-12-05T00:23:25.000Z, finished 2026-12-05T00:40:00.000Z, after 16 minutes 35 seconds.',
      )
    })

    it('totals the cases and links each one needing a look', () => {
      const html = ReportPage.build(SUITE_RUN, [PASSING, FAILING], null)

      expect([linesOf(html, '<p>1 of'), linesOf(html, '<li><a')]).toEqual([
        ['<p>1 of 2 cases passed, 1 failed, 0 errored. 1 passed every run.</p>'],
        [
          '<li><a href="#questions-about-my-notes--mornington-walk">mornington-walk</a>: conversation.answer.contains broke in 1 of 1 runs: expected Saltmarsh, got Kestrel</li>',
        ],
      ])
    })

    it('leaves out the list when every case passed', () => {
      expect(ReportPage.build(SUITE_RUN, [PASSING], null)).not.toContain('Needs a look')
    })

    it('lists the groups in the suite order, whatever order the cases finished in', () => {
      const html = ReportPage.build(SUITE_RUN, [PASSING, FAILING], null)

      expect(linesOf(html, '<h2>').filter((line) => line !== '<h2>Needs a look</h2>')).toEqual([
        '<h2>Questions about my notes</h2>',
        '<h2>Working with lists</h2>',
      ])
    })
  })
})
