import { describe, expect, it } from 'vitest'
import { SpendJson } from '../spend-json'
import { CaseSpend } from '../case-spend'
import { RunSpend } from '../run-spend'
import { aRecordedCall, aRunRecord } from '../../run-record-builder'
import { ProviderCall } from '../../../../session/transcript/models/record/provider-call'
import { TokenUsage } from '../../../../model/providers/models/token-usage'

const PRICE = { promptUsdPerMillion: 1, completionUsdPerMillion: 2 }
const SKILLS = 'no skill in this vault is named x; this vault defines todo'
const REFUSED_ONCE = { skills: 1, noteNotChosen: 0, repeatedLookup: 0, anchor: 0, other: 0 }

const aRecord = (usage: TokenUsage | null) =>
  aRunRecord({
    providerCalls: [new ProviderCall(1000, usage)],
    calls: [aRecordedCall('grep_notes', {}, SKILLS, true)],
  })

describe('SpendJson', () => {
  describe('buildCase', () => {
    // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
    it('carries median and highest per figure, partial runs, refusals and a numbered entry per run', () => {
      const spend = CaseSpend.of([aRecord(new TokenUsage(1_000_000, 0))])

      expect(SpendJson.buildCase(spend, PRICE)).toEqual({
        promptTokens: { median: 1_000_000, highest: 1_000_000 },
        completionTokens: { median: 0, highest: 0 },
        modelCalls: { median: 1, highest: 1 },
        toolCalls: { median: 1, highest: 1 },
        modelTimeMs: { median: 1000, highest: 1000 },
        costUsd: { median: 1, highest: 1 },
        partialRuns: 0,
        refusals: REFUSED_ONCE,
        runs: [
          {
            run: 1,
            promptTokens: 1_000_000,
            completionTokens: 0,
            callsWithoutUsage: 0,
            modelCalls: 1,
            toolCalls: 1,
            modelTimeMs: 1000,
            costUsd: 1,
            refusals: REFUSED_ONCE,
          },
        ],
      })
    })

    it('writes null rather than 0 for an unpriced cost', () => {
      const spend = CaseSpend.of([aRecord(new TokenUsage(10, 0))])

      expect(SpendJson.buildCase(spend, null)).toMatchObject({ costUsd: null })
    })
  })

  describe('buildRun', () => {
    it('writes null rather than 0 for unknown tokens and their cost', () => {
      expect(SpendJson.buildRun(RunSpend.of(aRecord(null)), PRICE)).toEqual({
        promptTokens: null,
        completionTokens: null,
        callsWithoutUsage: 1,
        modelCalls: 1,
        toolCalls: 1,
        modelTimeMs: 1000,
        costUsd: null,
        refusals: REFUSED_ONCE,
      })
    })
  })
})
