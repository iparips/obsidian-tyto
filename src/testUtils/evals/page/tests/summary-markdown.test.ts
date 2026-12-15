import { describe, expect, it } from 'vitest'
import { SummaryMarkdown } from '../summary-markdown'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunOutcome, RunPassed } from '../../check/run-outcome'
import { CaseTally } from '../../report/case-tally'
import { SuiteRun } from '../../suite-run/suite-run'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'
import { ProviderCall } from '../../../../session/transcript/models/record/provider-call'
import { TokenUsage } from '../../../../model/providers/models/token-usage'
import { AnswerArrived } from '../../../../model/providers/models/stream-timing'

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

    // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
    it('totals the cases and gives each group a table with a row per case', () => {
      expect(SummaryMarkdown.build(SUITE_RUN, [PASSING, FAILING], null)).toBe(
        [
          '# Eval results',
          'Commit abc1234. Model zai-glm-5-3-flash. Plugin 0.5.6. Still running.',
          '1 of 2 cases passed, 1 failed, 0 errored. 1 passed every run.',
          'Spent over 4 runs: 0 prompt and 0 completion tokens, 0 model calls, 0 tool calls, 0.0 s of model time, 0 refusals, $0.000.',
          [
            '## Questions about my notes',
            '',
            '| Verdict | Case | Passed | Errored | Issue |',
            '| ------- | ---- | ------ | ------- | ----- |',
            '| pass | massage-therapist | 1/1 | 0 |  |',
            '| fail | mornington-walk | 1/2 | 1 | conversation.answer.contains broke in 1 of 3 runs: expected Saltmarsh, got Kestrel |',
            '',
            '| Case | Prompt tokens | Completion tokens | Model calls | Tool calls | Model time | Refusals | Cost |',
            '| ---- | ------------- | ----------------- | ----------- | ---------- | ---------- | -------- | ---- |',
            '| massage-therapist | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0.0 s / 0.0 s | none | $0.000 / $0.000 |',
            '| mornington-walk | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0.0 s / 0.0 s | none | $0.000 / $0.000 |',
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

    describe('when the runs streamed', () => {
      const answeredAt = (firstAnswerMs: number, usage: TokenUsage | null = null) =>
        new ProviderCall(5000, usage, new AnswerArrived(0, firstAnswerMs, 2000))

      const streamedTally = (id: string, ...runs: ProviderCall[][]) =>
        CaseTally.of(
          anEvalCase({ id, group: 'questions-about-my-notes', runs: runs.length }),
          runs.map(() => new RunPassed([])),
          runs.map((providerCalls) => aRunRecord({ providerCalls })),
        )

      const streamLineOf = (tallies: CaseTally[]) =>
        SummaryMarkdown.build(SUITE_RUN, tallies, null)
          .split('\n')
          .find((line) => line.startsWith('Over '))

      it('names the median first answer over every call', () => {
        const tally = streamedTally('a', [answeredAt(1000), answeredAt(2000), answeredAt(4000)])

        expect(streamLineOf([tally])).toBe('Over 3 calls: first answer 2.0 s median.')
      })

      it('names the median rate', () => {
        const tally = streamedTally('a', [answeredAt(1000, new TokenUsage(1000, 294))])

        expect(streamLineOf([tally])).toBe(
          'Over 1 call: first answer 1.0 s median, 147 tok/s median.',
        )
      })

      it('counts every call once across several cases and runs, errored ones included', () => {
        const errored = CaseTally.of(
          anEvalCase({ id: 'b', group: 'questions-about-my-notes', runs: 1 }),
          [new RunErrored('timed out')],
          [aRunRecord({ providerCalls: [answeredAt(4000)] })],
        )
        const tally = streamedTally('a', [answeredAt(1000)], [answeredAt(2000), answeredAt(8000)])

        expect(streamLineOf([tally, errored])).toBe('Over 4 calls: first answer 3.0 s median.')
      })

      it('puts the spend total after the stream medians', () => {
        const lines = SummaryMarkdown.build(
          SUITE_RUN,
          [streamedTally('a', [answeredAt(1000)])],
          null,
        )
          .split('\n')
          .filter((line) => line !== '')

        expect(lines.slice(3, 5)).toEqual([
          'Over 1 call: first answer 1.0 s median.',
          'Spent over 1 run: tokens unknown, 1 model call, 0 tool calls, 5.0 s of model time, 0 refusals.',
        ])
      })
    })

    describe('when the suite model has no price', () => {
      it('names no cost anywhere', () => {
        const unpriced = { ...SUITE_RUN, model: 'mistral-small-4' }

        expect(SummaryMarkdown.build(unpriced, [PASSING, FAILING], null)).not.toMatch(/Cost|\$/)
      })
    })
  })
})
