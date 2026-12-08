---
created: 2026-12-09
updated: 2026-12-09
---

# Engine

## ModelService

In src/engine/tests/edit-engine-call-timing.test.ts, since ModelService is built only inside TurnRunnerFactory. The mocked complete drives the listener it is handed, its fourth argument, before resolving; aClock supplies the readings in call order: start, request sent, each chunk, end.

The existing cases keep their expectations unchanged. Their complete never touches the listener, so ProviderCall's default NoChunkArrived makes new ProviderCall(5000, null) still equal what is recorded.

### askModel

```text
startedAtMs = now
stopwatch = new ReplyStopwatch(nowMsFn)
answer = complete(messages, schemas, signal, stopwatch)
durationMs = now - startedAtMs
recordCallEnded(durationMs, usage of answer or null, stopwatch.getTiming())
```

```text
a reply with an answer
  records AnswerArrived with the first token, first answer and last chunk from the request
  records the duration and usage as today
  the requirements' tool call: chunks at 0.4, 1.2 and 3.4 s give first answer 1200 and 147 tok/s
thinking for 6 s before the first text
  records a first token under 1 s and a first answer of 6 s
the user cancels after the first answer chunk at 2.0 s
  records AnswerArrived with the first answer at 2000 and null usage
the provider fails after thinking chunks only
  records NoAnswerArrived
the provider returns before any chunk
  records NoChunkArrived
two steps
  records each step its own timing, so the stopwatch is per call
```

## ReplyStopwatch

In src/engine/tests/reply-stopwatch.test.ts (new), where turn-cancellation-controller.test.ts and the other engine/turn tests already sit. aClock again.

### markRequestSent, markChunkArrived and getTiming

```text
markRequestSent: sentAtMs = now
markChunkArrived(kind):
  at = now - sentAtMs
  firstTokenMs ??= at
  if kind is answer: firstAnswerMs ??= at
  lastChunkMs = at
getTiming:
  no first token: NoChunkArrived
  no first answer: NoAnswerArrived(firstTokenMs, lastChunkMs)
  else AnswerArrived(firstTokenMs, firstAnswerMs, lastChunkMs)
```

```text
nothing marked
  gives NoChunkArrived
only the request marked
  gives NoChunkArrived
other chunks only
  gives NoAnswerArrived from the first chunk to the last
an answer as the very first chunk
  gives a first answer equal to the first token
answer chunks after other chunks
  keeps the first answer at the first answer chunk, not a later one
the request marked twice, as a retry does
  measures from the second mark, so the back-off is not waiting on the model
```
