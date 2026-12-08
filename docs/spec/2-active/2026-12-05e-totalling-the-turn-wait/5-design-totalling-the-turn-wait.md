---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Design

## Goal

ModelService (Engine) puts each call's duration on its end report, the reducer (Session) totals it on the turn's progress entry, and EntryProgress (Session Views) names the total with the transcription on the header from 10 s.

## Behaviour Change

| Concern                       | Today                           | New                                                   |
| ----------------------------- | ------------------------------- | ----------------------------------------------------- |
| Call end report               | inFlight false                  | Also the call's duration                              |
| Progress entry                | Lines and spend                 | Also the calls ended and their total duration         |
| Header, wait under 10 s       | `4 of 20 steps used`            | Unchanged                                             |
| Header, wait from 10 s        | `4 of 20 steps used`            | `4 of 20 steps used, waited 1 m 40 s across 5 calls`  |
| Header with refusals          | `4 of 20 steps used, 1 refused` | The wait follows the refusals                         |
| Turn whose only call failed   | No progress block               | A block headed `working, waited ...` from 10 s (D5)   |
| Restored turn                 | Spend as recorded               | Wait as recorded; none on a turn recorded before this |
| PanelReducer progress helpers | Private to PanelReducer         | Moved to ProgressEntries, beside AskedEntries         |
| A line onto an existing entry | Rebuilds it, dropping the spend | Keeps the spend and the wait already on it            |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Model as ModelService [Engine]
    participant Publisher as TurnProgressPublisher [Engine]
    participant Events as useEngineEvents [Session Views]
    participant Reducer as PanelReducer [Session]
    participant Entries as ProgressEntries [Session, new]
    participant Turn as HistoryTurn [Session Views]
    participant Header as EntryProgress [Session Views]

    Note over Model: complete returns an outcome, never throws
    alt "Today"
        Model->>Publisher: modelCallEndedFn
        Note over Reducer: no action, the entry holds no wait
    else "New"
        Model->>Publisher: modelCallEndedFn with durationMs
        Note over Publisher,Events: SessionProgress publishes it on modelCalls
        Events->>Reducer: reduce modelCallEnded [new]
        Reducer->>Entries: withWait [new]
        Note over Entries: one more call and its duration on the open turn's progress entry
        Turn->>Header: render with wait and transcriptionMs [new]
        Note over Header: shown when the total reaches 10 s
    end
```

Arrows: uses-relationship (client to supplier). The publisher reaches the panel through SessionListeners, which no arrow draws, since nothing calls back up it.

## The Header Text

Built in EntryProgress beside summaryOf, from the entry's wait and the user entry's transcriptionMs:

```text
total ms = wait.waitedMs + (transcriptionMs ?? 0)
calls    = wait.calls + (transcriptionMs present ? 1 : 0)
seconds  = floor(total ms / 1000)
shown    = wait present and seconds >= SHOW_WAIT_FROM_SECONDS
duration = under 60: "12 s"; else "1 m 40 s", or "2 m" on a whole minute
text     = "waited <duration> across <calls> call" + "s" unless calls is 1
header   = existing header, then ", " + text when shown
```

No wait on the entry means a turn recorded before this change, so the transcription alone is never shown: it would undercount the turn.

## The Move To ProgressEntries

PanelReducer is at 110 code lines, and withWait takes it past 120. withProgressLine and withSpend move unchanged into ProgressEntries, beside AskedEntries, and withWait joins them. The move is its own commit, with no behaviour change.

## New Interfaces

See [5-design-interfaces.md](5-design-interfaces.md), in build order.

## Architecture Doc

None. The total rides on the progress entry, which 7-the-panel.md already lists among the entries a restore brings back.

## Logging

None. The transcript already records each call's duration.

## Unit Tests

See [6-unit-tests.md](6-unit-tests.md).

## Out Of Scope

- Styling. The wait is part of the header text and takes its style.
- src/session/models reaches its limit of 10 files with progress-entries.ts. A split is its own change.

## References

- [2-requirements.md](2-requirements.md)
- `src/engine/turn/model-service.ts:47` - recordCallEnded, whose duration the end report also carries
- `src/engine/turn-progress-publisher.ts:28` - modelCallEndedFn
- `src/session/session-progress.ts:40` - the two modelCalls publishes
- `src/session/session-listeners.ts:39` - ModelCallReport
- `src/session/models/panel-reducer.ts:104` - withProgressLine and withSpend, which move
- `src/session/views/hooks/useEngineEvents.ts:12` - EngineEventPorts
- `src/session/views/HistoryTurn.tsx:31` - where the progress entry is rendered
- `src/session/views/EntryProgress.tsx:63` - summaryOf
