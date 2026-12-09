---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Spend Interfaces

The figures a run and a case spent, and the price table, in build order after the refusal counts in [5-design-interfaces.md](5-design-interfaces.md).

## Figures

src/testUtils/evals/spend/median-and-highest.ts (new). Of an even count the median is the mean of the middle two, as StreamMedians (Session) takes it:

```typescript
export class MedianAndHighest {
  private constructor(
    readonly median: number,
    readonly highest: number,
  ) {}
  // Null figures are left out; null when none is left.
  static of(figures: readonly (number | null)[]): MedianAndHighest | null
}
```

src/testUtils/evals/spend/run-spend.ts (new). A retried provider call is one ProviderCall (Session) timed across its retries, carrying its last attempt's usage, so a failed attempt adds no tokens:

```typescript
export class RunSpend {
  private constructor(
    // Summed over the calls that carried usage; null where calls were made and none did (D4).
    readonly tokens: TokenUsage | null,
    readonly callsWithoutUsage: number,
    readonly modelCalls: number,
    readonly toolCalls: number,
    readonly modelTimeMs: number,
    readonly refusals: RefusalCounts,
  ) {}
  static of(record: RunRecord): RunSpend
  // Known tokens summed; null only where every run's are.
  static total(runs: readonly RunSpend[]): RunSpend
  isPartial(): boolean
  getCostUsd(price: ModelPrice): number | null
}
```

src/testUtils/evals/spend/case-spend.ts (new). Each figure is null only where no run has one:

```typescript
export class CaseSpend {
  private constructor(readonly runs: readonly RunSpend[]) {}
  static of(records: readonly RunRecord[]): CaseSpend
  getPromptTokens(): MedianAndHighest | null
  getCompletionTokens(): MedianAndHighest | null
  getModelCalls(): MedianAndHighest | null
  getToolCalls(): MedianAndHighest | null
  getModelTimeMs(): MedianAndHighest | null
  getCostUsd(price: ModelPrice): MedianAndHighest | null
  countPartialRuns(): number
  getTotal(): RunSpend
}
```

src/testUtils/evals/eval-config.ts declares ModelPrice and MODEL_PRICES, keeping it free of imports, and src/testUtils/evals/spend/model-prices.ts (new) imports both. Values are docs/user/7-choosing-a-model.md's: deepseek-v4-1-flash-1017 0.30 / 1.20, zai-glm-5-3-flash 0.15 / 0.50, zai-glm-5-3 and zai-glm-5-4 1.40 / 4.40, mistral-medium-latest 1.50 / 7.50, mistral-large-4 0.70 / 2.10.

```typescript
export interface ModelPrice {
  promptUsdPerMillion: number
  completionUsdPerMillion: number
}
// USD per million tokens on Mistral, as docs/user/7-choosing-a-model.md lists them.
export const MODEL_PRICES: Readonly<Record<string, ModelPrice>>

export class ModelPrices {
  static findFor(model: string): ModelPrice | null
}
```

src/testUtils/evals/report/case-tally.ts, a method:

```typescript
getSpend(): CaseSpend
```

The page builders and the JSON shape are in [5-design-reports.md](5-design-reports.md).
