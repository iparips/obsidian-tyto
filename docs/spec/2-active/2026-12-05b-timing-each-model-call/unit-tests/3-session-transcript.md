---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: Session Transcript

Tests sit in src/session/transcript/tests. Renderer tests build RecordedTurnStep values directly through src/testUtils/transcript-documents.ts, and sit in tests/document, one file per section of the document.

## TranscriptRepository

### recordCallEnded

In transcript-repository.test.ts.

```text
open = last step; if none, return
replace it with open.withProviderCall(new ProviderCall(durationMs, usage))
```

```text
a step is open
  the step carries the duration and usage
  a charge recorded afterwards keeps the duration
  the progress-line range closed by the next recordCall keeps the duration
the call returned no usage
  the step carries the duration and null usage
no step was recorded
  records nothing and does not throw
```

## Seconds

### of

In a new seconds.test.ts.

```text
return (durationMs / 1000).toFixed(1) + ' s'
```

```text
3400 ms reads 3.4 s
12000 ms reads 12.0 s
a duration under 50 ms reads 0.0 s
```

## TranscriptTurnStep

### response

In document/transcript-step-call-line.test.ts. TranscriptCallLine.of (Session Transcript, new) writes the Call and Spend line that response opens on.

```text
if nothing spoke and no charge: the no-reply line, ending " after <Seconds>" where a call is recorded
otherwise open on one line: Call, where recorded, then Spend, where charged
```

```text
a step that returned
  charged, with usage
    names 3.4 s, 5,200 prompt and 140 completion tokens and the spend on one line
  not charged, ending on a text reply
    names the duration and tokens on a line of its own
  with no usage
    names the duration alone, then the spend
a step whose call failed
  says the provider call did not return after 12.0 s
  writes no Call line
a step the user cancelled mid-call
  says the provider call did not return after 5.0 s
a step with no ProviderCall
  renders the Spend line exactly as today
```

## TranscriptMetadata

### rows

In document/transcript-metadata.test.ts.

```text
durations = steps with a ProviderCall, sorted
none: 'none timed'
otherwise: count, sum, median (mean of the middle two when even), last
```

```text
three calls of 1.0, 2.0 and 6.0 seconds
  reads 3 calls: 9.0 s total, 2.0 s median, 6.0 s slowest
four calls of 1.0, 1.0, 2.0 and 6.0 seconds
  takes the median as 1.5 s
one call
  says 1 call
a failed call among them
  counts it
steps with no ProviderCall
  reads none timed
```

## TranscriptTurnSection And TranscriptEntryLines

### build and of

In document/transcript-session-edges.test.ts, which renders entries through Transcript.build. A turn's utterance renders in TranscriptTurnSection.build, and an error in TranscriptEntryLines.of.

```text
turn: the Utterance line, then Transcription: <Seconds> where the turn's user entry carries transcriptionMs
error: the Error line, then the same where set
```

```text
a spoken utterance of 1.8 seconds
  writes Transcription: 1.8 s beneath the utterance
a typed utterance
  writes the utterance line alone
a failed transcription of 12.0 seconds
  writes Transcription: 12.0 s beneath the error
```
