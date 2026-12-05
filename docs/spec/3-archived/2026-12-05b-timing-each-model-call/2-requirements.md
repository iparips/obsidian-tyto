---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Requirements

## Motivation

Turns feel slow, and the suspicion is the Mistral API. Nothing in the transcript can confirm or refute it. A turn step records what was sent, what came back and what it was charged, but not how long the model took to answer.

Without a duration, "slow" has no owner. A turn of eight steps at two seconds each and a turn of two steps where one call took fifteen seconds feel the same from the panel. They need different fixes: fewer steps in the first, a provider or model question in the second.

The transcript is the record this repo already diagnoses turns from, and it is what Ilya pastes into a session when something goes wrong. Putting the timing there means the evidence arrives with the rest of the turn, with no second log to correlate.

## Who Reads The Timing

The same two readers as every other transcript line, per the archived spec 2026-09-18d-a-transcript-that-diagnoses: a model reading it as pasted context, and a person beside the panel. A line earns its place by changing what a reader concludes.

That spec also set a per-step line budget. A duration renders on every step of every turn, so it shares a line the step already writes where one fits, rather than adding a line per step.

## In Scope

### Every model call names how long it took

Each turn step records the wall-clock time of its provider call: from the moment the request is sent until its response has been read. The step renders it in the transcript, in seconds to one decimal place.

The clock covers the whole provider call, network and queueing included, because that is what the user waits for. Separating server time from network time needs data the API does not return, and is not attempted.

### A call that failed or was cancelled is timed too

A step whose provider call failed, or was cancelled by the user, still records how long it ran before it ended. A call that hung for forty seconds and then errored is the strongest evidence of a slow provider, and it is the step that today records nothing about the reply.

### What the call carried, beside how long it took

Mistral returns token usage on every chat completion. The step names the prompt and completion tokens on the same line as the duration (D2), so a slow call can be read against how much it was sent.

### The session's model time at a glance

The Session metadata table gains one row summarising every timed chat call: how many, the total, the median and the slowest (D3). A reader answering "is Mistral slow?" reads one row before reading any step.

### The transcription call is timed

The voice utterance reaches the model through a second Mistral request, to voxtral, before the turn starts. That call is timed, failed calls included, and its duration renders on the utterance entry it produced (D1). It is not counted in the metadata summary, which answers how the chat model performs.

## Out Of Scope

- The panel. Nothing changes in what the user sees while a turn runs; the timing is read from a copied transcript.
- Acting on the timing: timeouts, retries, streaming, or a faster model. This spec measures, and a fix is its own spec once the numbers say which one.
- Tool call timing. Vault reads and greps run locally, and the suspicion is the API.
- Timing across a restore. A restored session keeps counts, not recorded steps, so a step from before the restore has no timing to show. This matches how the transcript treats every other per-step value.
- The eval suite's reports. Eval transcripts carry the timing for free; aggregating it across runs is not asked for.

## Scenarios

### A step names its call's duration

Given a turn step whose provider call took 3.4 seconds
When the transcript is read
Then that step names 3.4 s

### A failed call still names its duration

Given a turn step whose provider call failed after 12.0 seconds
When the transcript is read
Then that step says the provider call did not return
And names 12.0 s

### A cancelled call names how long it ran

Given a turn the user stopped while its provider call had run 5.0 seconds
When the transcript is read
Then the last step names 5.0 s

### The metadata summarises every call

Given a session of three timed calls taking 1.0, 2.0 and 6.0 seconds
When the transcript is read
Then the metadata row names 3 calls, 9.0 s in total, 2.0 s median and 6.0 s slowest

### A step names its tokens beside its duration

Given a turn step whose provider call took 3.4 seconds and reported 5,200 prompt and 140 completion tokens
When the transcript is read
Then that step's line names 3.4 s, 5,200 prompt tokens and 140 completion tokens

### A spoken utterance names its transcription time

Given an utterance whose transcription call took 1.8 seconds
When the transcript is read
Then the utterance entry names 1.8 s

## References

### Task

- `src/model/providers/mistral-provider.ts` - open first: request() is the single fetch both calls go through, and parseResponse() is where usage would be read
- `src/engine/turn/model-service.ts` - askModel() records the step before the call and awaits complete(), so it brackets the call from outside the provider
- `src/session/transcript/transcript-repository.ts` - recordCall() opens the step and recordCharge() amends it afterwards; a duration is a second post-call amendment of the same shape
- `src/session/transcript/transcript-turn-step.ts` - response() and its Spend line, where a duration would share a line
- `src/session/transcript/transcript-metadata.ts` - the table the summary row joins
- `src/session/views/hooks/useRecording.ts` - where the transcription call is made, outside any turn
- [3-decisions.md](3-decisions.md) - D1 to D3, all resolved

### Project

- [../../3-archived/2026-09-18d-a-transcript-that-diagnoses/2-requirements.md](../../3-archived/2026-09-18d-a-transcript-that-diagnoses/2-requirements.md) - open before placing the line: the per-step line budget and the failed-call wording

### Architecture

- [../../../developer/architecture/2-vocabulary.md](../../../developer/architecture/2-vocabulary.md) - a turn step is one model call; the timing belongs to the step, not the turn
- [../../../developer/architecture/5-asking-the-model.md](../../../developer/architecture/5-asking-the-model.md) - where the provider boundary sits
