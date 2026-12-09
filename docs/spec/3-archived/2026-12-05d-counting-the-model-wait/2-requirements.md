---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Requirements

## Motivation

A provider call can take 20 to 70 seconds, and the panel shows only `Thinking…` while it runs. The user cannot tell a slow provider from a stuck turn, or either from the harness doing work. A copied transcript names each call's duration, but only after the turn ends.

Measured on 2026-12-05: one turn's final reply, 421 completion tokens, took 73.9 s, while another call in the same session returned 604 tokens in 2.8 s. The wait was the provider's, and nothing on screen said so.

A live count of seconds during the call tells the user who they are waiting on and for how long. It also lets them judge when to stop the turn, which the panel already offers.

## In Scope

### The panel counts the seconds of a running provider call

While a turn's provider call is in flight, the panel shows how many seconds it has run, ticking each second. Placement and wording are D1 and D3.

### The count belongs to one call

Each provider call starts its own count from zero (D2). Between calls, while the harness runs tools, the panel shows no count.

### The count ends with the call

When the call returns, fails or is cancelled, the count goes. A turn parked on the user, choosing a note or answering a question, shows none.

### The engine says when a call starts and ends

The turn already reports progress lines and spend to the panel as it runs. It gains a report that a provider call started and one that it ended, through the same path.

## Out Of Scope

- A timeout on the provider call. Decided against on 2026-12-05; this spec only shows the wait.
- Durations on the progress lines once a call is done, and a per-turn total. Both were offered alongside the live count; this spec starts with the count alone.
- The transcript. 2026-12-05b-timing-each-model-call already records every call's duration there.

## Scenarios

### A slow call shows its count climbing

Given a turn whose provider call has been running for 12 seconds
When the user looks at the panel
Then the panel shows 12 s against the wait

### A second call starts its own count

Given a turn whose first call took 20 seconds and whose tool step has run
When the second call has been running for 3 seconds
Then the panel shows 3 s

### No count while tools run

Given a turn between two provider calls, running a grep
When the user looks at the panel
Then the panel shows no count

### The count goes when the call returns

Given a provider call showing a count
When the call returns
Then the count is gone

### Stopping the turn clears the count

Given a provider call showing a count
When the user stops the turn
Then the count is gone

## References

### Task

- `src/engine/turn/model-service.ts` - open first: askModel() already reads the clock either side of complete(), which is where the two reports go
- `src/engine/turn-progress-publisher.ts` - spentFn is the shape the start and end reports copy
- `src/session/views/hooks/useEngineEvents.ts` - onTurnSpent is the subscription the new reports mirror, through SessionListeners
- `src/session/views/PendingEntry.tsx` - renders `Thinking…` per phase today, the likely home of the count
- `src/session/views/hooks/useRecording.ts` - where the transcription call runs, for D4
- [3-decisions.md](3-decisions.md) - D1 to D4

### Project

- [../../3-archived/2026-12-05b-timing-each-model-call/2-requirements.md](../../3-archived/2026-12-05b-timing-each-model-call/2-requirements.md) - open when deciding what the count measures: it fixed the clock as the whole provider call, queueing included

### Architecture

- [../../../developer/architecture/7-the-panel.md](../../../developer/architecture/7-the-panel.md) - how engine reports reach the panel's entries, and what belongs in neither list
