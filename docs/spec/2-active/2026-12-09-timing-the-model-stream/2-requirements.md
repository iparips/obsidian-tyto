---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Requirements

## Motivation

The recommended model, DeepSeek V4.1 Flash 1017 at low effort, has no published speed figures. Artificial Analysis benchmarks it at none, high and max only, so the comparison in the user guide gives its price and nothing else.

Tyto times each provider call today, but only end to end: it waits for the whole reply before reading any of it. A call's duration mixes the wait for the first answer with the time spent writing it, so it cannot say how quickly a model starts answering or how fast it writes.

Streaming the reply gives both. An eval run then measures the recommended model on our own cases, and every copied transcript carries the same figures for a user's own turns.

## In Scope

### The chat call streams

MistralProvider (Model) asks for a streamed reply and assembles the chunks into the same ChatTurn (Model) it returns today. Nothing above the ChatProvider (Model) interface changes what it receives (D1). complete gains an optional listener the provider tells as chunks arrive (D5).

### Each call records three new times

- First token: from the request being sent to the first chunk of any kind, thinking included.
- First answer token: to the first chunk carrying reply text or a tool call, which excludes thinking (D2).
- Output rate: completion tokens over the time from the first token to the last chunk (D3).

A call that never reached a chunk records none of them. A call cancelled or failed after its first chunk keeps the times it reached, but no output rate, since it has no usage.

### The transcript names them

Each step's Call line names the first answer token and the output rate beside the duration and tokens it carries today. The metadata table's Model time row gains the median of each across the session. A step whose call returned no reply, such as a cancelled one, has no Call line: its no-reply line names the first answer instead.

### An eval run summarises them

The run's summary.md names the median first answer token and median output rate across every call in the run (D4). This is what fills the comparison's low row.

## Out Of Scope

- Showing the reply as it arrives. The panel waits for the whole reply, as today.
- Transcription. It stays a single request.
- The user guide's comparison table. Filling its low row from an eval run is a doc change after this ships.

## Scenarios

### A tool call's times reach the transcript

Given a call whose first chunk arrives after 0.4 s, whose first tool call chunk arrives after 1.2 s, and whose last chunk arrives after 3.4 s with 440 completion tokens
When the user copies the transcript
Then the step's Call line reads `Call: 3.4 s, first answer 1.2 s, 147 tok/s, ...` and keeps its token counts

### A reasoning model's thinking delays the first answer

Given a call that sends thinking chunks for 6 s before its first text chunk
When the call ends
Then its first token is under 1 s and its first answer token is about 6 s

### A cancelled call keeps what it reached

Given a call cancelled after its first answer chunk at 2.0 s
When the user copies the transcript
Then the step's no-reply line names the first answer at 2.0 s and no output rate

### A run summarises its calls

Given an eval run whose calls took first answers of 1, 2 and 4 s
When the run finishes
Then summary.md names a median first answer of 2.0 s

## References

### Task

- `src/model/providers/mistral-provider.ts` - open first: complete sends the request and parses one JSON body, which streaming replaces
- `src/model/providers/mistral-mapper.ts` - reads content as a string or chunks and drops thinking chunks; the stream's deltas take the same shapes
- `src/engine/turn/model-service.ts` - times each call with nowMsFn either side of complete
- `src/session/transcript/transcript-call-line.ts` and `src/session/transcript/transcript-metadata.ts` - the Call line and Model time row the times join
- `src/testUtils/evals/page/summary-markdown.ts` - the run summary the medians join

### Project

- [../../../user/6-choosing-a-model.md](../../../user/6-choosing-a-model.md) - the comparison whose columns these figures mirror

### Architecture

- [../../../developer/architecture/5-asking-the-model.md](../../../developer/architecture/5-asking-the-model.md) - how a request is built and what the provider returns
