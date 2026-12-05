import { describe, expect, it } from 'vitest'
import { SummaryMarkdown } from '../summary-markdown'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from '../../check/run-outcome'
import { CaseTally } from '../../report/case-tally'
import { SuiteRun } from '../../results/suite-run'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'zai-glm-5-3-flash',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date('2026-12-05T00:23:25Z'),
}
const BROKEN = CheckedAssertion.broken('conversation', 'answer.contains', 'Saltmarsh', 'Kestrel')

const tallyOf = (id: string, outcomes: RunOutcome[]) =>
  CaseTally.of(
    anEvalCase({ id, group: 'questions-about-my-notes', runs: outcomes.length }),
    outcomes,
    outcomes.map(() => aRunRecord()),
  )

const PASSING = tallyOf('massage-therapist', [new RunPassed([])])
const FAILING = tallyOf('mornington-walk', [
  new RunPassed([]),
  new RunFailed([BROKEN]),
  new RunErrored('429 after retries'),
])

describe('SummaryMarkdown', () => {
  describe('build', () => {
    it('says the suite is still running before the last case finishes', () => {
      expect(SummaryMarkdown.build(SUITE_RUN, [PASSING], null)).toContain(
        'Commit abc1234. Model zai-glm-5-3-flash. Plugin 0.5.6. Still running.',
      )
    })

    it('says how long the suite took once every case has finished', () => {
      const markdown = SummaryMarkdown.build(SUITE_RUN, [PASSING], new Date('2026-12-05T00:40:00Z'))

      expect(markdown).toContain('Plugin 0.5.6. Finished after 16 minutes 35 seconds.')
    })

    it('totals the cases and gives each group a table with a row per case', () => {
      expect(SummaryMarkdown.build(SUITE_RUN, [PASSING, FAILING], null)).toBe(
        [
          '# Eval results',
          'Commit abc1234. Model zai-glm-5-3-flash. Plugin 0.5.6. Still running.',
          '1 of 2 cases passed, 1 failed, 0 errored.',
          [
            '## Questions about my notes',
            '',
            '| Verdict | Case | Passed | Errored | Issue |',
            '| ------- | ---- | ------ | ------- | ----- |',
            '| pass | massage-therapist | 1/1 | 0 |  |',
            '| fail | mornington-walk | 1/2 | 1 | conversation.answer.contains broke in 1 of 3 runs: expected Saltmarsh, got Kestrel |',
          ].join('\n'),
          '## Failed runs',
          [
            '### questions-about-my-notes/mornington-walk',
            '',
            '- Run 2: conversation.answer.contains: expected Saltmarsh, got Kestrel',
            '- Run 3 errored: 429 after retries',
          ].join('\n'),
        ].join('\n\n') + '\n',
      )
    })

    it('leaves out the failed runs when every case passed', () => {
      expect(SummaryMarkdown.build(SUITE_RUN, [PASSING], null)).not.toContain('## Failed runs')
    })

    // A note's text reaches the actual, and a pipe or a newline in it would break the table.
    it('escapes pipes, angle brackets and newlines in an issue', () => {
      const broken = CheckedAssertion.broken('vault', 'note.under', 'a', '<b> | c\nd')
      const tally = tallyOf('plan-call-grandma', [new RunFailed([broken])])

      expect(SummaryMarkdown.build(SUITE_RUN, [tally], null)).toContain(
        'expected a, got &lt;b> \\| c<br>d |',
      )
    })
  })
})
