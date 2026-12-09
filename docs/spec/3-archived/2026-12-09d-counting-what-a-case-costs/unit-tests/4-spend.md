---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: The Spend Package

Tests sit in src/testUtils/evals/spend/tests/, one file per class, built from aRunRecord, aRecordedCall and ProviderCall (Session).

## MedianAndHighest

### of

```text
drop nulls; none left -> null
median of odd count is the middle; of even, the mean of the middle two; highest is the last
```

```text
five figures: names the middle and the largest
four figures: takes the mean of the middle two
nulls among them: leaves them out
only nulls, or none: null
```

## RunSpend

### of and isPartial

```text
tokens = sum of usage over calls with usage; null when calls exist and none has usage
callsWithoutUsage, modelCalls = providerCalls.length, toolCalls = calls.length
modelTimeMs = sum of durationMs; refusals = RefusalCounts.of(calls)
```

```text
every call carries usage
  sums prompt and completion tokens, and is not partial
one call failed with no usage beside calls that carry it
  sums the known tokens, counts one call without usage, and is partial
no call carries usage
  has unknown tokens, still counting its calls and model time
no model call at all
  has zero tokens, not unknown
```

### total and getCostUsd

```text
total: sum every figure; tokens null only where every run's are
cost = prompt / 1e6 * promptUsdPerMillion + completion / 1e6 * completionUsdPerMillion; null where tokens are
```

```text
a partial and a whole run: sums the known tokens and keeps the call count without usage
every run unknown: tokens unknown
a priced run: costs its tokens at the price
a run with unknown tokens: has no cost
```

## CaseSpend

### of, figures, getCostUsd, countPartialRuns and getTotal

```text
each figure = MedianAndHighest.of(runs' figure); cost likewise over runs' getCostUsd
```

```text
five runs, matching the requirements' challenges-last-month scenario
  names the median and highest of each figure across them
one run partial
  counts it in the median and highest, and counts one partial run
one run with unknown tokens beside known ones
  leaves it out of the token figures only
a priced case
  names the median and highest cost over its runs
  leaves a run with unknown tokens out of the cost
the total
  sums every run's figures and refusals, as RunSpend.total does
```

## ModelPrices

### findFor

```text
a model MODEL_PRICES names: its price
any other model: null
```

## CaseTally

### getSpend

In src/testUtils/evals/report/tests/case-tally.test.ts.

```text
a tally of three records
  builds the spend from those records, errored ones included
```
