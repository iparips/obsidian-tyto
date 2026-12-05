---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: Engine And Panel

The two places a clock is read, and the reducer between the hook and the transcript.

## ModelService

### askModel

ModelService is built only inside TurnRunnerFactory, so it is tested through anEngine with a nowMsFn and a TranscriptRepository. A new engine/tests/edit-engine-call-timing.test.ts, beside conversation-turn-runner-endings.test.ts, which drives the same mocked complete.

```text
recordCall(parts, historyLength, budget)
startedAt = nowMsFn()
answer = await complete(...)
recordCallEnded(nowMsFn() - startedAt, answer succeeded ? answer.value.usage : null)
return answer
```

```text
a reply carrying usage, with the clock reading 1000 then 4400
  the step records 3400 ms and the reply's usage
a provider failure, with the clock reading 0 then 12000
  the step records 12000 ms and null usage
  the turn still ends failed
a call the user cancels mid-flight, with the clock reading 0 then 5000
  the step records 5000 ms
  the turn still ends cancelled
a turn of two steps
  each step records its own duration
a turn cancelled before its first call
  records no step and reads no clock
```

## PanelReducer

### reduce

In src/session/tests/panel-reducer.test.ts.

```text
transcript: the user entry takes transcriptionMs where the action carries it
failed: the error entry takes transcriptionMs where the action carries it
```

```text
a transcript action carrying 1800 ms
  opens a turn whose user entry carries 1800 ms
a transcript action carrying none
  opens a turn whose user entry has no transcriptionMs
a failed transcription carrying 12000 ms
  the error entry carries 12000 ms
  stays retryable
```

## useRecording

### transcribe

Through SessionPanel in src/session/views/tests/SessionPanelTranscript.test.tsx, which already copies a transcript from a rendered panel. The panel is given nowMsFn as a prop.

```text
startedAt = nowMsFn()
transcript = await ports.transcribe(blob, mimeType)
elapsed = nowMsFn() - startedAt
failed: dispatch failed with transcriptionMs = elapsed
succeeded and not blank: runTurnFn(text, elapsed)
```

```text
a recording transcribed while the clock reads 0 then 1800
  the copied transcript names Transcription: 1.8 s under the utterance
a transcription that fails while the clock reads 0 then 12000
  the copied transcript names Transcription: 12.0 s under the error
a retry after that failure
  times the retried call, not the sum of both
a typed instruction
  the copied transcript names no transcription line
no nowMsFn given
  transcribes and runs the turn as today
```

## aClock

### aClock

In src/testUtils/tests/builders.test.ts, new.

```text
return each reading in order, then the last one again
```

```text
three readings
  returns them in order
read past the last
  returns the last again
```
