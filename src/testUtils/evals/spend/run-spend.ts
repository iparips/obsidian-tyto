import { TokenUsage } from '../../../model/providers/models/token-usage'
import { ProviderCall } from '../../../session/transcript/models/record/provider-call'
import { ModelPrice } from '../eval-config'
import { RunRecord } from '../run/run-record'
import { RefusalCounts } from './refusal-counts'

// One run's figures. A retried provider call is one ProviderCall timed across its
// retries, carrying its last attempt's usage, so a failed attempt adds no tokens.
export class RunSpend {
  // eslint-disable-next-line max-params -- Private, called only by of and total, which set the six together
  private constructor(
    // Summed over the calls that carried usage; null where calls were made and none did.
    readonly tokens: TokenUsage | null,
    readonly callsWithoutUsage: number,
    readonly modelCalls: number,
    readonly toolCalls: number,
    readonly modelTimeMs: number,
    readonly refusals: RefusalCounts,
  ) {}

  static of(record: RunRecord): RunSpend {
    const calls = record.providerCalls
    const usages = calls.flatMap((call) => (call.usage ? [call.usage] : []))
    return new RunSpend(
      RunSpend.sumKnown(usages, calls.length > 0),
      calls.length - usages.length,
      calls.length,
      record.calls.length,
      RunSpend.sumDurations(calls),
      RefusalCounts.of(record.calls),
    )
  }

  // Known tokens summed; null only where every run's are.
  static total(runs: readonly RunSpend[]): RunSpend {
    const usages = runs.flatMap((run) => (run.tokens ? [run.tokens] : []))
    return new RunSpend(
      RunSpend.sumKnown(usages, runs.length > 0),
      RunSpend.sumOf(runs, (run) => run.callsWithoutUsage),
      RunSpend.sumOf(runs, (run) => run.modelCalls),
      RunSpend.sumOf(runs, (run) => run.toolCalls),
      RunSpend.sumOf(runs, (run) => run.modelTimeMs),
      RefusalCounts.sum(runs.map((run) => run.refusals)),
    )
  }

  // Tokens known but undercounted: some calls carried usage and some did not.
  isPartial(): boolean {
    return this.tokens !== null && this.callsWithoutUsage > 0
  }

  getCostUsd(price: ModelPrice): number | null {
    if (this.tokens === null) return null
    return (
      (this.tokens.prompt / 1e6) * price.promptUsdPerMillion +
      (this.tokens.completion / 1e6) * price.completionUsdPerMillion
    )
  }

  // Unknown rather than zero where there was something to count and none of it was known.
  private static sumKnown(usages: readonly TokenUsage[], anyCounted: boolean): TokenUsage | null {
    if (anyCounted && usages.length === 0) return null
    return new TokenUsage(
      usages.reduce((total, usage) => total + usage.prompt, 0),
      usages.reduce((total, usage) => total + usage.completion, 0),
    )
  }

  private static sumDurations(calls: readonly ProviderCall[]): number {
    return calls.reduce((total, call) => total + call.durationMs, 0)
  }

  private static sumOf(runs: readonly RunSpend[], figureFn: (run: RunSpend) => number): number {
    return runs.reduce((total, run) => total + figureFn(run), 0)
  }
}
