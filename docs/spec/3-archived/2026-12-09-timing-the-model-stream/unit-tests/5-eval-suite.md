---
created: 2026-12-09
updated: 2026-12-09
---

# Eval Suite

## SummaryMarkdown

In src/testUtils/evals/page/tests/summary-markdown.test.ts. aRunRecord gains providerCalls, defaulting to [], so the existing exact-document case stays green with no line added.

### build

```text
after describeTotals: describeStreamTimes(tallies), left out when both medians are null
describeStreamTimes:
  calls = every record's providerCalls, across every tally
  medians = StreamMedians.of(calls)
  "Over N calls: first answer X median, R median." naming only what is present
```

```text
runs whose calls took first answers of 1, 2 and 4 s
  names a median first answer of 2.0 s over 3 calls
calls with rates
  names the median rate as 147 tok/s
calls spread over several cases and runs, errored ones included
  counts every call once
no call streamed
  adds no line, so the document matches today's
```

## TurnDriver

The live suite is the only caller, and its existing tests drive no provider. Covered by the eval acceptance check rather than a unit case.

### drive

```text
providerCalls = run.transcript.recordedSteps() with a providerCall, in step order
```

## RetryingChatProvider

In src/testUtils/evals/provider/tests/retrying-chat-provider.test.ts.

### complete

```text
pass listener to the first complete and to every retry
```

```text
a listener given
  reaches the first attempt
  reaches each retry
```

## AccountFailureBreaker

In src/testUtils/evals/provider/tests/account-failure-breaker.test.ts.

### complete

```text
stopped: failure, listener untouched
otherwise pass listener to complete
```

```text
a listener given
  reaches the provider
the breaker has stopped
  never touches the listener
```
