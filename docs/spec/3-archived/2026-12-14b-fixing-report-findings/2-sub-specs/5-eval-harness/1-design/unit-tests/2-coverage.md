---
created: 2026-12-14
updated: 2026-12-15
---

# Unit Tests: Coverage Findings

The three coverage findings a unit test closes, all landing in C2. D5-8 and D5-9 cover the two that only the evals reach.

## RetryingChatProvider.complete With The Default Wait (C2)

```text
no waitFn given -> wait(delay): a promise settled by setTimeout after delay ms
```

The existing tests inject waitFn, so the default never runs. New, in provider/tests/retrying-chat-provider.test.ts, with vi.useFakeTimers:

```text
complete, given no wait
  retries a 429 only once the first delay has passed on the clock
```

Arrange a provider answering 429 then success. Act: start complete, then await vi.advanceTimersByTimeAsync(1999) and check the provider was called once, then await vi.advanceTimersByTimeAsync(1). Assert two calls and the success. The async form matters: the timer is set only once the first call's promise settles, so the synchronous advanceTimersByTime leaves the retry unsent.

## ConsoleReporter.reportCase And reportSuite (C2)

```text
reportCase, reportSuite -> nothing: a trial run prints failed runs only
```

New, in results/tests/console-reporter.test.ts:

```text
reportCase and reportSuite
  print nothing when a case and the suite end
```

## PanelRecorder: A Published Warning (C2)

```text
publisher.publishRunningLow(text) -> warnings channel -> reducer 'warned' -> a warning entry
```

New, in run/tests/panel-recorder.test.ts:

```text
records a running-low warning as the panel shows it
```

Assert getItems() whole, as the file's other tests assert their entries.
