---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Unit Tests

One heading per production method, in build order.

## ModelService

New file `src/engine/tests/edit-engine-model-call-reports.test.ts`, driven through anEngine with a publisher whose two callbacks are spies.

### askModel

```text
modelCallStartedFn
await complete
modelCallEndedFn, whatever the outcome
```

```text
a call that returns
  reports the start before the call and the end after it
a call that fails
  reports the end
a call the user cancels
  reports the end
```

## SessionProgress

`src/session/tests/session-progress.test.ts`.

### publisher

```text
modelCallStartedFn publishes { inFlight: true } on modelCalls
modelCallEndedFn publishes { inFlight: false }
```

```text
a call starts
  publishes a call in flight
a call ends
  publishes no call in flight
```

## useModelCalls

New file `src/session/views/hooks/tests/useModelCalls.test.ts`.

```text
on report: inFlight from the report; started + 1 when it is in flight
```

```text
before any report
  holds no call in flight and none started
a call starts
  holds it in flight as call 1
the call ends
  holds no call in flight, still call 1
a second call starts
  holds it in flight as call 2
```

## useWaitSeconds

New file `src/session/views/hooks/tests/useWaitSeconds.test.ts`, with fake timers and a stepped nowMsFn.

```text
waitKey null: null
on waitKey change: start = now
each second: floor((now - start) / 1000)
```

```text
no key
  returns null
a key held for 12 seconds
  returns 12
the key changes after 20 seconds
  returns 0, then counts from the change
```

## PendingEntry

`src/session/views/tests/PendingEntry.test.tsx`. Existing cases pass no call in flight and keep their assertions.

```text
key = transcribing | call number while thinking and in flight | null
count shown when seconds >= SHOW_COUNT_FROM_SECONDS
```

```text
thinking with a call in flight
  shows the line alone under 3 seconds
  shows the line and the seconds from 3 seconds
thinking with no call in flight
  shows the line with no count
transcribing for 4 seconds
  shows Transcribing… 4 s
cancelling with a call in flight
  shows Stopping… with no count
```
