---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Reports

The builders that put the spend on the page and in the JSON, and what each writes. Every one takes the price as ModelPrices.findFor(suiteRun.model), null for an unpriced model.

## Builders

src/testUtils/evals/page/markdown-text.ts (new), SummaryMarkdown.escape moved unchanged:

```typescript
// Safe inside a table cell or a list item: a note's text carries pipes, angle brackets and newlines.
export class MarkdownText {
  static escape(text: string): string
}
```

src/testUtils/evals/page/failed-runs-markdown.ts (new), SummaryMarkdown's buildFailedRuns, describeFailedRun and describeBroken moved unchanged, with buildFailedRuns renamed build:

```typescript
export class FailedRunsMarkdown {
  // A heading per case that did not pass, then a line per run that did not.
  static build(tallies: readonly CaseTally[]): string[]
}
```

src/testUtils/evals/page/spend-markdown.ts (new):

```typescript
export class SpendMarkdown {
  // One group's cases, after that group's verdict table.
  static buildTable(tallies: readonly CaseTally[], price: ModelPrice | null): string
  // Empty where no run was recorded.
  static describeTotal(tallies: readonly CaseTally[], price: ModelPrice | null): string[]
  static describeRun(spend: RunSpend, price: ModelPrice | null): string
}
```

src/testUtils/evals/spend/spend-text.ts (new), added in the build: SpendMarkdown passed 120 lines with its formatting inline, and page/ would hold eleven files with it there:

```typescript
// How a spend figure reads on a page: a thousands separator, and dollars to three places.
export class SpendText {
  static number(figure: number): string
  static count(figure: number, noun: string): string
  static dollars(usd: number): string
  static describeTokens(tokens: TokenUsage): string
}
```

src/testUtils/evals/spend/spend-json.ts (new):

```typescript
export class SpendJson {
  static buildCase(spend: CaseSpend, price: ModelPrice | null): object
  static buildRun(spend: RunSpend, price: ModelPrice | null): object
}
```

Existing callers, public signatures unchanged. The private SummaryMarkdown.buildGroup, ResultsJson.buildGroup and ResultsJson.buildCase each gain a trailing price: ModelPrice | null parameter.

- SummaryMarkdown.build (Evals) adds SpendMarkdown.describeTotal after describeStreamTimes, and buildGroup appends SpendMarkdown.buildTable for the group's tallies below its verdict table.
- ResultsJson.build (Evals) adds spend to the run block, SpendJson.buildRun over RunSpend.total of every case's runs; buildCase adds spend, SpendJson.buildCase(tally.getSpend(), price).
- RunLog.build (Evals) adds a Spend section after Then, SpendMarkdown.describeRun(RunSpend.of(record), price).

## summary.md

Counts carry a thousands separator, times go through Seconds (Session), and dollars take three decimals. A cell reads median / highest. Tokens add ", N partial" where runs were partial and read "unknown" where no run had any. Refusals are summed over the runs, by kind in REFUSAL_KINDS order, or "none". The Cost column is left out for an unpriced model, and reads "unknown" where no run had tokens. Only the prompt cell carries the partial count, as below. A median of an even count can read as a half, "1.5 / 2".

```markdown
| Case                  | Prompt tokens              | Completion tokens | Model calls | Tool calls | Model time     | Refusals           | Cost            |
| --------------------- | -------------------------- | ----------------- | ----------- | ---------- | -------------- | ------------------ | --------------- |
| challenges-last-month | 63,120 / 136,404           | 1,210 / 2,980     | 6 / 12      | 8 / 16     | 9.4 s / 21.7 s | none               | $0.020 / $0.045 |
| mornington-walk       | 41,800 / 52,060, 1 partial | 900 / 1,400       | 5 / 7       | 6 / 9      | 7.1 s / 30.2 s | skills 2, anchor 1 | $0.014 / $0.017 |
```

The total, after the stream medians line:

```markdown
Spent over 25 runs: 1,234,567 prompt and 45,210 completion tokens (2 runs partial), 150 model calls, 200 tool calls, 312.4 s of model time, 37 refusals, $0.425.
```

Where no run had tokens the line reads "tokens unknown" in their place, and names no cost.

## run-N.md

```markdown
## Spend

6 model calls, 8 tool calls, 9.4 s of model time. 63,120 prompt and 1,210 completion tokens. Refusals: skills 2, anchor 1. Cost $0.020.
```

A partial run says "63,120 prompt and 1,210 completion tokens, 1 call without usage". A run with no usage says "Tokens unknown: no call carried usage." A run with no refusals says "Refusals: none."

## results.json

A run entry is RunSpend as JSON. The run block's spend is one without run, over every run of the suite.

```json
{
  "promptTokens": { "median": 63120, "highest": 136404 },
  "completionTokens": { "median": 1210, "highest": 2980 },
  "modelCalls": { "median": 6, "highest": 12 },
  "toolCalls": { "median": 8, "highest": 16 },
  "modelTimeMs": { "median": 9400, "highest": 21700 },
  "costUsd": { "median": 0.02, "highest": 0.045 },
  "partialRuns": 0,
  "refusals": { "skills": 0, "noteNotChosen": 0, "repeatedLookup": 0, "anchor": 0, "other": 0 },
  "runs": [
    {
      "run": 1,
      "promptTokens": 63120,
      "completionTokens": 1210,
      "callsWithoutUsage": 0,
      "modelCalls": 6,
      "toolCalls": 8,
      "modelTimeMs": 9400,
      "costUsd": 0.02,
      "refusals": { "skills": 0, "noteNotChosen": 0, "repeatedLookup": 0, "anchor": 0, "other": 0 }
    }
  ]
}
```

Unknown tokens and an unpriced cost are null, never 0. Dollars are unrounded in the JSON.
