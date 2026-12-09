import { ModelPrice } from '../eval-config'
import { CaseSpend } from './case-spend'
import { RefusalCounts } from './refusal-counts'
import { REFUSAL_KINDS } from './refusal-kinds'
import { RunSpend } from './run-spend'

// Spend as results.json carries it. Unknown tokens and an unpriced cost are null,
// never 0, and dollars are left unrounded.
export class SpendJson {
  static buildCase(spend: CaseSpend, price: ModelPrice | null): object {
    return {
      promptTokens: spend.getPromptTokens(),
      completionTokens: spend.getCompletionTokens(),
      modelCalls: spend.getModelCalls(),
      toolCalls: spend.getToolCalls(),
      modelTimeMs: spend.getModelTimeMs(),
      costUsd: price === null ? null : spend.getCostUsd(price),
      partialRuns: spend.countPartialRuns(),
      refusals: SpendJson.buildRefusals(spend.getTotal().refusals),
      runs: spend.runs.map((run, at) => ({ run: at + 1, ...SpendJson.buildRun(run, price) })),
    }
  }

  static buildRun(spend: RunSpend, price: ModelPrice | null): object {
    return {
      promptTokens: spend.tokens?.prompt ?? null,
      completionTokens: spend.tokens?.completion ?? null,
      callsWithoutUsage: spend.callsWithoutUsage,
      modelCalls: spend.modelCalls,
      toolCalls: spend.toolCalls,
      modelTimeMs: spend.modelTimeMs,
      costUsd: price === null ? null : spend.getCostUsd(price),
      refusals: SpendJson.buildRefusals(spend.refusals),
    }
  }

  private static buildRefusals(refusals: RefusalCounts): Record<string, number> {
    return Object.fromEntries(REFUSAL_KINDS.map((kind) => [kind, refusals.getCount(kind)]))
  }
}
