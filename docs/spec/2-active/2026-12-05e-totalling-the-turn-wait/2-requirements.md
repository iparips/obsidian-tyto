---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Requirements

## Motivation

The pending line now counts each provider call while it runs, but the count goes when the call ends. Once a turn finishes, nothing on screen says how much of it was spent waiting on providers rather than on the harness.

A turn of four calls and a transcription can wait well over a minute in total. A user who sees that total can tell a slow turn from a slow provider after the fact, and can compare one turn against another.

## In Scope

### The progress header names the turn's wait

The collapsed progress block's visible header gains the total wait and the number of calls behind it (D3): `3 of 20 steps used, waited 1 m 40 s across 5 calls`.

### Every provider call counts

Each model call counts, and so does the transcription that opened the turn (D1). Failed and cancelled calls count too: the wait was real.

### Only a wait worth naming shows

The total shows once it reaches 10 s (D2). A turn that waited less shows the header as it does today.

### The total survives a restore

The total is part of the turn's record, so a restored session shows it as it was. A turn recorded before this change shows none.

### The header updates while the turn runs

Each call adds to the total as it ends, so a running turn's header climbs as the spend does.

## Out Of Scope

- The live count on the pending line. 2026-12-05d-counting-the-model-wait owns it, and the in-flight call joins the total only when it ends.
- The copied transcript. It already names each call's duration.
- The eval panel recorder. It records what the evals assert on, and none asserts on the wait.

## Scenarios

### A slow turn names its wait

Given a turn whose transcription took 6 s and whose four model calls took 94 s in total
When the turn ends
Then the progress header reads `4 of 20 steps used, waited 1 m 40 s across 5 calls`

### A quick turn shows no wait

Given a typed turn whose two model calls took 7 s in total
When the turn ends
Then the progress header reads `2 of 20 steps used`

### A batched turn names more steps than calls

Given a turn whose one model call batched four searches and took 12 s
When the turn ends
Then the progress header reads `3 of 20 steps used, waited 12 s across 1 call`

### A restored turn keeps its wait

Given a session whose last turn showed `waited 40 s across 3 calls`
When the session is restored
Then that turn's header still reads `waited 40 s across 3 calls`

## References

### Task

- `src/session/views/EntryProgress.tsx` - open first: summaryOf builds the header the wait joins
- `src/engine/turn/model-service.ts` - askModel already measures each call's duration for the transcript
- `src/session/models/panel-reducer.ts` - withSpend is the shape the wait copies, onto the same progress entry
- `src/session/views/HistoryTurn.tsx` - renders the progress entry and holds the turn whose user entry carries transcriptionMs

### Project

- [../2026-12-05d-counting-the-model-wait/5-design-interfaces.md](../2026-12-05d-counting-the-model-wait/5-design-interfaces.md) - the call reports this change extends

### Architecture

- [../../../developer/architecture/7-the-panel.md](../../../developer/architecture/7-the-panel.md) - what the panel's entries hold, and why they are restored as written
