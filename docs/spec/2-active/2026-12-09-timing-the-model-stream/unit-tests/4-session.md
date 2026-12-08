---
created: 2026-12-09
updated: 2026-12-09
---

# Session

## ProviderCall

In src/session/transcript/tests/provider-call.test.ts (new).

### getFirstAnswerMs and getOutputTokensPerSecond

```text
getFirstAnswerMs: switch kind; answer gives firstAnswerMs, others null
getOutputTokensPerSecond:
  usage null or noChunk: null
  interval = lastChunkMs - firstTokenMs; zero: null
  usage.completion / (interval / 1000)
```

```text
AnswerArrived with usage
  gives the first answer and completion tokens per second from the first token
  440 tokens from 400 to 3400 ms gives 146.67
NoAnswerArrived with usage
  gives no first answer but a rate, since thinking tokens were still written
AnswerArrived without usage, as a cancel leaves it
  gives the first answer and no rate
NoChunkArrived
  gives neither
a zero interval, as a buffered body produces
  gives no rate rather than infinity
```

## StreamMedians

In src/session/transcript/tests/stream-medians.test.ts (new).

### of

```text
firstAnswers = calls' getFirstAnswerMs, non-null; rates likewise
each median of its sorted list, mean of the middle two when even; null when empty
```

```text
first answers of 1, 2 and 4 s
  gives 2000
an even count
  gives the mean of the middle two
calls that never reached an answer
  are left out of the first answer, not counted as zero
no call with a rate
  gives a null rate
no calls
  gives both null
```

## TranscriptCallLine and TranscriptTurnStep

In src/session/transcript/tests/document/transcript-step-call-line.test.ts, asserting on the document as its cases do today.

### describeWait, and the call and no-reply lines that use it

```text
describeWait: Seconds.of(duration), then ", first answer " + Seconds.of(firstAnswer) where present
call: describeWait, then ", " + TokenRate.of(rate) where present, then the tokens as today
no-reply line: NO_REPLY_RECORDED + " after " + describeWait
```

```text
a step whose call reached an answer with usage
  reads Call: 3.4 s, first answer 1.2 s, 147 tok/s, 5,200 prompt and 440 completion tokens
a step with an answer and no usage
  reads Call: 3.4 s, first answer 1.2 s
a step whose call never streamed
  reads exactly as today, which the existing cases keep asserting
a cancelled step that reached an answer at 2.0 s
  reads no reply recorded: the provider call did not return after 5.0 s, first answer 2.0 s
  names no rate
```

## TranscriptMetadata

In src/session/transcript/tests/document/transcript-metadata.test.ts, under the Model time row's describe.

### modelTime

```text
today's text, then ", first answer " + median + " median" and ", " + TokenRate + " median", each where present
```

```text
three timed calls that streamed
  appends the first answer median and the rate median after slowest
calls with no stream timing
  reads exactly as today
no call timed
  still reads none timed
```

## TranscriptRepository

In src/session/transcript/tests/transcript-repository.test.ts, under "when a provider call ends". The existing cases pass two arguments and keep their expectations through the default.

### recordCallEnded

```text
open step: withProviderCall(new ProviderCall(durationMs, usage, streamTiming))
no open step: records nothing, as today
```

```text
a step is open and the call streamed an answer
  puts the stream timing on the step's provider call beside the duration and usage
  keeps it once the step is charged
no step was recorded
  records nothing, with a timing as without
```
