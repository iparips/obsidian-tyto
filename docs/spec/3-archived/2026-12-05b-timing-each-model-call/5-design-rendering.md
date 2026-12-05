---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: What The Transcript Reads

Every transcript line the change adds or alters. The design is in [5-design-timing-each-model-call.md](5-design-timing-each-model-call.md).

## Which Line The Duration Shares

The archived spec 2026-09-18d-a-transcript-that-diagnoses gives each step one line, and the Spend line holds it. Spend renders only on a charged step, so a step ending on a text reply, a stuck step and a failed step write none. The duration renders on every step, so it takes whichever line the step already writes, per D5.

| Step                               | Line                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| Returned and charged               | - Call: 3.4 s, 5,200 prompt and 140 completion tokens. Spend: 1 charged, 3 of 20 used |
| Returned, not charged              | - Call: 2.1 s, 5,600 prompt and 80 completion tokens                                  |
| Returned, no usage in the response | - Call: 3.4 s. Spend: 1 charged, 3 of 20 used                                         |
| Failed or cancelled                | - no reply recorded: the provider call did not return after 12.0 s                    |
| No ProviderCall recorded           | Today's lines, unchanged                                                              |

A returned step with no charge is the one place a line is added: the step ending a turn on a text reply, or the stuck step. Each happens at most once per turn.

Which row applies is decided by the branch TranscriptTurnStep.response (Session Transcript) already takes. An empty reply slice with no charge is the failed or cancelled row; every other branch opens on the Call line.

## Number Formats

- Seconds to one decimal place, then " s": 3400 ms reads "3.4 s". Seconds.of (Session Transcript, new) owns it, so all three renderers agree.
- Token counts grouped in thousands with a comma, from toLocaleString('en-US'). A transcript pasted from another machine reads the same.

## The Metadata Row

One row, after Turns, field "Model time". It counts every step holding a ProviderCall, failed and cancelled calls included.

| Timed calls | Value                                              |
| ----------- | -------------------------------------------------- |
| None        | none timed                                         |
| One         | 1 call: 6.0 s total, 6.0 s median, 6.0 s slowest   |
| Three       | 3 calls: 9.0 s total, 2.0 s median, 6.0 s slowest  |
| Four        | 4 calls: 10.0 s total, 1.5 s median, 6.0 s slowest |

The median of an even count is the mean of the middle two (D9). The four-call row is 1.0, 1.0, 2.0 and 6.0 seconds.

## The Transcription Line

A second line beneath the entry, written only where the entry carries transcriptionMs.

```text
Utterance: add bananas to the list
Transcription: 1.8 s
```

```text
Error (transcription): API responded 503: upstream timeout
Transcription: 12.0 s
```

A typed utterance, a picked suggestion and an entry restored from a record written before this change carry none, and render as today.
