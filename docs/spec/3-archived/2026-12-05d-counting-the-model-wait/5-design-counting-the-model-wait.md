---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Design

## Goal

ModelService (Engine) reports when each provider call starts and ends, and PendingEntry (Session Views) counts the seconds of the running call or transcription from 3 s. The user sees who they are waiting on and for how long.

## Behaviour Change

| Concern                           | Today                    | New                                            |
| --------------------------------- | ------------------------ | ---------------------------------------------- |
| Pending line during a call        | Thinking…                | Thinking…, then Thinking… 3 s from 3 s onwards |
| Pending line between calls        | Thinking…                | Thinking…, unchanged                           |
| Second call in one turn           | Thinking…                | Count restarts from zero                       |
| Pending line during transcription | Transcribing…            | Transcribing…, then Transcribing… 3 s          |
| Stopping a turn                   | Stopping…                | Stopping…, unchanged, no count                 |
| Engine reports to the panel       | Progress lines and spend | Also each call starting and ending             |
| Transcript                        | Each call's duration     | Unchanged                                      |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine]
    participant Model as ModelService [Engine]
    participant Provider as ChatProvider [Model Providers]
    participant Publisher as TurnProgressPublisher [Engine]
    participant Listeners as SessionListeners [Session]
    participant Pending as PendingEntry [Session Views]

    Runner->>Model: askModel
    alt "Today"
        Note over Pending: shows Thinking… for the whole turn
    else "New"
        Model->>Publisher: modelCallStartedFn [new]
        Publisher->>Listeners: modelCalls.publish [new]
        Note over Pending: call number goes up, so the count restarts from zero
    end
    Model->>Provider: complete
    Provider-->>Model: ChatTurn outcome
    Note over Model,Provider: a failure or cancel is an outcome too, never a throw
    alt "New"
        Model->>Publisher: modelCallEndedFn [new]
        Publisher->>Listeners: modelCalls.publish [new]
        Note over Pending: no call in flight, so the count goes
    end
    Model-->>Runner: ChatTurn outcome
```

Arrows: uses-relationship (client to supplier); dashed lines are returns. The panel's hook subscribes to SessionListeners, so no arrow runs from it to PendingEntry.

## New Interfaces

See [5-design-interfaces.md](5-design-interfaces.md), in build order.

## Architecture Doc

Append to the "What Is In Neither" section of `docs/developer/architecture/7-the-panel.md`:

> The wait count. It lives in the view for the length of one call, so a restored panel shows none and a copied transcript names the call's duration instead.

## Logging

None. The transcript already records each call's duration.

## Unit Tests

See [6-unit-tests.md](6-unit-tests.md).

## Out Of Scope

- Styling beyond the text. The count is part of the pending line's text and takes its style.

## References

- [2-requirements.md](2-requirements.md)
- `src/engine/turn/model-service.ts:31` - askModel, where the two reports bracket complete
- `src/engine/turn/turn-runner-factory.ts:106` - the one ModelService construction
- `src/engine/turn-progress-publisher.ts:24` - spentFn, the last parameter today
- `src/session/session-progress.ts:25` - publisher(), which passes the callbacks
- `src/wiring/session-panel-props-builder.ts:186` - enginePanelProps, and the Pick list at :237
- `src/session/views/HistoryList.tsx:46` - where PendingEntry is rendered
- `src/session/views/SessionPanel.tsx:26` - SessionPanelProps
