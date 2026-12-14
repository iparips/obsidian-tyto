import { describe, expect, it } from 'vitest'
import { RunSpend } from '../run-spend'
import { aRecordedCall, aRunRecord } from '../../run-record-builder'
import { ProviderCall } from '../../../../session/transcript/models/record/provider-call'
import { TokenUsage } from '../../../../model/providers/models/token-usage'

const PRICE = { promptUsdPerMillion: 0.3, completionUsdPerMillion: 1.2 }
const SKILLS_REASON = 'call load_skill for todo now, then call this again declaring it.'

const aCall = (durationMs: number, usage: TokenUsage | null) => new ProviderCall(durationMs, usage)

const figuresOf = (run: RunSpend) => ({
  tokens: run.tokens,
  callsWithoutUsage: run.callsWithoutUsage,
  modelCalls: run.modelCalls,
  toolCalls: run.toolCalls,
  modelTimeMs: run.modelTimeMs,
  refusals: run.refusals.getTotal(),
  partial: run.isPartial(),
})

const runOf = (providerCalls: ProviderCall[]) =>
  RunSpend.of(
    aRunRecord({
      providerCalls,
      calls: [aRecordedCall('grep_notes'), aRecordedCall('grep_notes', {}, SKILLS_REASON, true)],
    }),
  )

describe('RunSpend', () => {
  describe('of', () => {
    describe('when every call carries usage', () => {
      it('sums prompt and completion tokens, and is not partial', () => {
        const run = runOf([
          aCall(800, new TokenUsage(1000, 50)),
          aCall(1200, new TokenUsage(2000, 70)),
        ])

        expect(figuresOf(run)).toEqual({
          tokens: { prompt: 3000, completion: 120 },
          callsWithoutUsage: 0,
          modelCalls: 2,
          toolCalls: 2,
          modelTimeMs: 2000,
          refusals: 1,
          partial: false,
        })
      })
    })

    describe('when one call failed with no usage beside calls that carry it', () => {
      it('sums the known tokens, counts one call without usage, and is partial', () => {
        const run = runOf([aCall(800, new TokenUsage(1000, 50)), aCall(300, null)])

        expect([run.tokens, run.callsWithoutUsage, run.isPartial()]).toEqual([
          { prompt: 1000, completion: 50 },
          1,
          true,
        ])
      })
    })

    describe('when no call carries usage', () => {
      it('has unknown tokens, still counting its calls and model time', () => {
        const run = runOf([aCall(800, null), aCall(300, null)])

        expect([run.tokens, run.modelCalls, run.modelTimeMs, run.isPartial()]).toEqual([
          null,
          2,
          1100,
          false,
        ])
      })
    })

    describe('when no model call was made', () => {
      it('has zero tokens, not unknown', () => {
        expect(runOf([]).tokens).toEqual({ prompt: 0, completion: 0 })
      })
    })
  })

  describe('total', () => {
    it('sums a partial and a whole run, keeping the count of calls without usage', () => {
      const partial = runOf([aCall(800, new TokenUsage(1000, 50)), aCall(300, null)])
      const whole = runOf([aCall(500, new TokenUsage(2000, 70))])

      expect(figuresOf(RunSpend.total([partial, whole]))).toEqual({
        tokens: { prompt: 3000, completion: 120 },
        callsWithoutUsage: 1,
        modelCalls: 3,
        toolCalls: 4,
        modelTimeMs: 1600,
        refusals: 2,
        partial: true,
      })
    })

    it('has unknown tokens when every run has unknown tokens', () => {
      const unknown = runOf([aCall(800, null)])

      expect(RunSpend.total([unknown, unknown]).tokens).toBeNull()
    })
  })

  describe('getCostUsd', () => {
    it('costs a run its tokens at the price', () => {
      const run = runOf([aCall(800, new TokenUsage(1_000_000, 500_000))])

      expect(run.getCostUsd(PRICE)).toBeCloseTo(0.9)
    })

    it('has no cost when the run has unknown tokens', () => {
      expect(runOf([aCall(800, null)]).getCostUsd(PRICE)).toBeNull()
    })
  })
})
