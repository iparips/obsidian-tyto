import { describe, expect, it } from 'vitest'
import { CaseSpend } from '../case-spend'
import { aRecordedCall, aRunRecord } from '../../run-record-builder'
import { ProviderCall } from '../../../../session/transcript/models/record/provider-call'
import { TokenUsage } from '../../../../model/providers/models/token-usage'

const PRICE = { promptUsdPerMillion: 1, completionUsdPerMillion: 2 }

// One run with a model call per prompt figure, each taking a second; null leaves its usage out.
const aRun = (prompts: (number | null)[], toolCalls = 0) =>
  aRunRecord({
    providerCalls: prompts.map(
      (prompt) => new ProviderCall(1000, prompt === null ? null : new TokenUsage(prompt, 10)),
    ),
    calls: Array.from({ length: toolCalls }, () => aRecordedCall('grep_notes')),
  })

describe('CaseSpend', () => {
  describe('when five runs spent different amounts', () => {
    const spend = CaseSpend.of([
      aRun([10_000, 10_000], 2),
      aRun([20_000, 20_000, 20_000], 4),
      aRun([60_000, 40_000, 36_000], 16),
      aRun([30_000, 33_000], 8),
      aRun([15_000], 1),
    ])

    it('names the median and highest of each figure across them', () => {
      expect({
        prompt: spend.getPromptTokens(),
        completion: spend.getCompletionTokens(),
        modelCalls: spend.getModelCalls(),
        toolCalls: spend.getToolCalls(),
        modelTimeMs: spend.getModelTimeMs(),
      }).toEqual({
        prompt: { median: 60_000, highest: 136_000 },
        completion: { median: 20, highest: 30 },
        modelCalls: { median: 2, highest: 3 },
        toolCalls: { median: 4, highest: 16 },
        modelTimeMs: { median: 2000, highest: 3000 },
      })
    })
  })

  describe('when one run is partial', () => {
    it('counts it in the median and highest, and counts one partial run', () => {
      const spend = CaseSpend.of([aRun([100]), aRun([300, null]), aRun([200])])

      expect([spend.getPromptTokens(), spend.countPartialRuns()]).toEqual([
        { median: 200, highest: 300 },
        1,
      ])
    })
  })

  describe('when one run has unknown tokens beside known ones', () => {
    it('leaves it out of the token figures only', () => {
      const spend = CaseSpend.of([aRun([100]), aRun([null, null]), aRun([300])])

      expect([spend.getPromptTokens(), spend.getModelCalls()]).toEqual([
        { median: 200, highest: 300 },
        { median: 1, highest: 2 },
      ])
    })
  })

  describe('getCostUsd', () => {
    it('names the median and highest cost over its runs', () => {
      const spend = CaseSpend.of([aRun([1_000_000]), aRun([2_000_000]), aRun([3_000_000])])

      expect(spend.getCostUsd(PRICE)).toEqual({ median: 2.00002, highest: 3.00002 })
    })

    it('leaves a run with unknown tokens out of the cost', () => {
      const spend = CaseSpend.of([aRun([1_000_000]), aRun([null])])

      expect(spend.getCostUsd(PRICE)).toEqual({ median: 1.00002, highest: 1.00002 })
    })
  })

  describe('getTotal', () => {
    it('sums every run, as RunSpend.total does', () => {
      const total = CaseSpend.of([aRun([100], 2), aRun([300, null], 1)]).getTotal()

      expect([total.tokens, total.modelCalls, total.toolCalls, total.callsWithoutUsage]).toEqual([
        { prompt: 400, completion: 20 },
        3,
        3,
        1,
      ])
    })
  })
})
