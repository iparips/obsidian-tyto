---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Unit Tests

One heading per production method, in build order. The ProgressEntries move changes no behaviour, so the existing panel-reducer tests cover it unchanged.

## ModelService

`src/engine/tests/edit-engine-model-call-reports.test.ts`. The end spy captures its argument, and the engine reads aClock.

### askModel

```text
durationMs = now after complete - now before it
modelCallEndedFn(durationMs)
```

```text
a call that returns
  reports the call's duration on the end
```

The existing three tests keep their event order and assert nothing new.

## SessionProgress

`src/session/tests/session-progress.test.ts`. The two existing tests change their expected report.

### publisher

```text
a call starts
  publishes a call in flight with no duration
a call ends
  publishes no call in flight, with the call's duration
```

## PanelReducer

`src/session/tests/panel-reducer.test.ts`, beside the turnSpent cases.

### reduce modelCallEnded, through ProgressEntries.withWait

```text
no progress entry: open one holding { calls: 1, waitedMs }
progress entry: calls + 1, waitedMs + durationMs, lines and spend kept
```

```text
the first call ends
  opens the progress entry with one call and its duration
a later call ends
  adds one call and its duration to the entry
a call ends after lines and spend
  keeps the lines and the spend
```

### reduce progressLine, through ProgressEntries.withProgressLine

```text
a line is published after a call ends
  keeps the wait
```

## useEngineEvents

New file `src/session/views/hooks/tests/useEngineEvents.test.ts`, renderHook with a dispatch spy and a real Listeners for modelCalls.

```text
durationMs null: nothing
otherwise: dispatch modelCallEnded
```

```text
a call starts
  dispatches nothing
a call ends
  dispatches modelCallEnded with its duration
```

## EntryProgress

`src/session/views/tests/EntryProgress.test.tsx`. Existing cases pass no wait and keep their assertions.

```text
total = waitedMs + transcriptionMs; calls = calls + 1 when transcribed
shown when floor(total / 1000) >= SHOW_WAIT_FROM_SECONDS
duration: s under a minute, m and s past it, m alone on a whole minute
```

```text
a wait under 10 s
  shows the header without it
a wait of 10 s
  appends waited 10 s across the calls
a spoken turn
  adds the transcription to the time and counts it as a call
one call
  says call rather than calls
a wait past a minute
  names minutes and seconds
a wait of a whole minute
  names the minutes alone
a turn that refused a step
  puts the wait after the refusals
a turn recorded before the wait
  shows no wait, whatever the transcription took
```

## HistoryTurn

`src/session/views/tests/HistoryEntry.test.tsx` holds no HistoryTurn cases, so a new file `src/session/views/tests/HistoryTurn.test.tsx`.

```text
a spoken turn with a wait
  counts the transcription in the header
```
