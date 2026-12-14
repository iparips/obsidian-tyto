import { describe, expect, it } from 'vitest'
import { SpendMarkdown } from '../spend-markdown'
import { CaseTally } from '../../report/case-tally'
import { RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRecordedCall, aRunRecord } from '../../run-record-builder'
import { RunSpend } from '../../spend/run-spend'
import { ProviderCall } from '../../../../session/transcript/models/record/provider-call'
import { TokenUsage } from '../../../../model/providers/models/token-usage'

const PRICE = { promptUsdPerMillion: 0.3, completionUsdPerMillion: 1.2 }
const SKILLS = 'no skill in this vault is named x; this vault defines todo'
const ANCHOR = 'anchor "x" not found in a.md, the note this edit reached'

const aCall = (durationMs: number, prompt: number | null, completion = 0) =>
  new ProviderCall(durationMs, prompt === null ? null : new TokenUsage(prompt, completion))

const tallyOf = (id: string, ...runs: Parameters<typeof aRunRecord>[0][]) =>
  CaseTally.of(
    anEvalCase({ id, runs: runs.length }),
    runs.map(() => new RunPassed([])),
    runs.map((fields) => aRunRecord(fields)),
  )

const rowsOf = (tallies: CaseTally[], price = PRICE as typeof PRICE | null) =>
  SpendMarkdown.buildTable(tallies, price).split('\n').slice(2)

const CHALLENGES = tallyOf(
  'challenges-last-month',
  { providerCalls: [aCall(4000, 63_120, 1210)], calls: [aRecordedCall('grep_notes')] },
  {
    providerCalls: [aCall(9000, 100_000, 2000), aCall(12_700, 36_404, 980)],
    calls: [aRecordedCall('grep_notes'), aRecordedCall('read_note')],
  },
)

describe('SpendMarkdown', () => {
  describe('buildTable', () => {
    describe('when the model is priced', () => {
      it('names the median and highest of each figure, and the cost to three places', () => {
        expect(SpendMarkdown.buildTable([CHALLENGES], PRICE).split('\n')).toEqual([
          '| Case | Prompt tokens | Completion tokens | Model calls | Tool calls | Model time | Refusals | Cost |',
          '| ---- | ------------- | ----------------- | ----------- | ---------- | ---------- | -------- | ---- |',
          '| challenges-last-month | 99,762 / 136,404 | 2,095 / 2,980 | 1.5 / 2 | 1.5 / 2 | 12.8 s / 21.7 s | none | $0.032 / $0.044 |',
        ])
      })
    })

    describe('when the model is not priced', () => {
      it('leaves out the Cost column', () => {
        expect(SpendMarkdown.buildTable([CHALLENGES], null).split('\n')[0]).toBe(
          '| Case | Prompt tokens | Completion tokens | Model calls | Tool calls | Model time | Refusals |',
        )
      })
    })

    describe('when a case has one partial run', () => {
      it('marks its prompt token cell with the partial count', () => {
        const tally = tallyOf(
          'walk',
          { providerCalls: [aCall(1000, 100), aCall(1000, null)] },
          { providerCalls: [aCall(1000, 300)] },
        )

        expect(rowsOf([tally])[0]).toContain('| walk | 200 / 300, 1 partial | 0 / 0 |')
      })
    })

    describe('when no run of a case carried usage', () => {
      it('reads its token cells and cost as unknown', () => {
        const tally = tallyOf('walk', { providerCalls: [aCall(1000, null)] })

        expect(rowsOf([tally])).toEqual([
          '| walk | unknown | unknown | 1 / 1 | 0 / 0 | 1.0 s / 1.0 s | none | unknown |',
        ])
      })
    })

    describe('when runs met refusals', () => {
      it('lists the kinds met in order, with counts summed over the runs', () => {
        const tally = tallyOf(
          'walk',
          { calls: [aRecordedCall('insert_text', {}, ANCHOR, true)] },
          {
            calls: [
              aRecordedCall('grep_notes', {}, SKILLS, true),
              aRecordedCall('grep_notes', {}, SKILLS, true),
            ],
          },
        )

        expect(rowsOf([tally], null)[0]).toMatch(/\| skills 2, anchor 1 \|$/)
      })
    })
  })

  describe('describeTotal', () => {
    it('names the sums over every run of every case, with the runs that were partial', () => {
      const partial = tallyOf('walk', { providerCalls: [aCall(1000, 100, 5), aCall(500, null)] })

      expect(SpendMarkdown.describeTotal([CHALLENGES, partial], null)).toEqual([
        'Spent over 3 runs: 199,624 prompt and 4,195 completion tokens (1 run partial), 5 model calls, 3 tool calls, 27.2 s of model time, 0 refusals.',
      ])
    })

    it('counts a run with unknown tokens as partial in the total', () => {
      const unknown = tallyOf('walk', { providerCalls: [aCall(1000, null)] })

      expect(SpendMarkdown.describeTotal([CHALLENGES, unknown], null)[0]).toContain(
        '199,524 prompt and 4,190 completion tokens (1 run partial)',
      )
    })

    it('adds the cost for a priced model', () => {
      expect(SpendMarkdown.describeTotal([CHALLENGES], PRICE)[0]).toMatch(
        /0 refusals, \$0\.0\d\d\.$/,
      )
    })

    it('returns nothing when no run was recorded', () => {
      expect(SpendMarkdown.describeTotal([], PRICE)).toEqual([])
    })
  })

  describe('describeRun', () => {
    const runOf = (providerCalls: ProviderCall[]) =>
      RunSpend.of(
        aRunRecord({ providerCalls, calls: [aRecordedCall('grep_notes', {}, SKILLS, true)] }),
      )

    it('names its calls, model time, tokens, refusals and cost', () => {
      expect(SpendMarkdown.describeRun(runOf([aCall(9400, 63_120, 1210)]), PRICE)).toBe(
        '1 model call, 1 tool call, 9.4 s of model time. 63,120 prompt and 1,210 completion tokens. Refusals: skills 1. Cost $0.020.',
      )
    })

    it('names how many calls carried no usage when the run is partial', () => {
      expect(
        SpendMarkdown.describeRun(runOf([aCall(1000, 100, 5), aCall(500, null)]), null),
      ).toContain('100 prompt and 5 completion tokens, 1 call without usage.')
    })

    it('says its tokens are unknown when no call carried usage, and names no cost', () => {
      expect(SpendMarkdown.describeRun(runOf([aCall(1000, null)]), PRICE)).toBe(
        '1 model call, 1 tool call, 1.0 s of model time. Tokens unknown: no call carried usage. Refusals: skills 1.',
      )
    })

    it('names no cost for an unpriced model', () => {
      expect(SpendMarkdown.describeRun(runOf([aCall(1000, 100)]), null)).not.toContain('Cost')
    })
  })
})
