---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Interfaces

Every signature the change adds or changes, in build order.

## Commit 1: ProgressEntries

`src/session/models/progress-entries.ts`, new. withProgressLine and withSpend move here from PanelReducer with their bodies and comments unchanged, made public static. PanelReducer's two cases call them.

```typescript
export class ProgressEntries {
  static withProgressLine(state: PanelState, line: ProgressLine): PanelState
  static withSpend(state: PanelState, spend: TurnSpendReport): PanelState
}
```

## Commit 2: The Wait On The Entry

`src/engine/turn-progress-publisher.ts`, modelCallEndedFn changed to take the duration:

```typescript
readonly modelCallEndedFn: (durationMs: number) => void = () => undefined,
```

`src/engine/turn/model-service.ts`, askModel reads the clock once and passes the same duration to recordCallEnded and modelCallEndedFn. No signature changes.

`src/session/session-listeners.ts`, ModelCallReport gains a field:

```typescript
export interface ModelCallReport {
  inFlight: boolean
  // null while the call is in flight
  durationMs: number | null
}
```

SessionProgress.publisher() publishes `{ inFlight: true, durationMs: null }` on a start and `{ inFlight: false, durationMs }` on an end.

`src/session/models/panel-state.ts`, the progress entry gains `wait?: TurnWaitReport`, and a report beside TurnSpendReport:

```typescript
// Every provider call the turn has finished, and how long they took together.
// The transcription is not here: it is on the turn's user entry already.
export interface TurnWaitReport {
  calls: number
  waitedMs: number
}
```

`src/session/models/panel-action.ts`, a member added to PanelAction:

```typescript
| { type: 'modelCallEnded'; durationMs: number }
```

`src/session/models/progress-entries.ts`, a method added to ProgressEntries. It opens the progress entry where none exists, as withSpend does (D5).

```typescript
static withWait(state: PanelState, durationMs: number): PanelState
```

PanelReducer gains the case, calling ProgressEntries.withWait.

withProgressLine changes body, not signature: it spreads the open entry rather than rebuilding it as `{ kind, lines }`. A call's tools publish their lines after the call ends, so a rebuilt entry would drop the wait that call just added.

`src/session/views/hooks/useEngineEvents.ts`, EngineEventPorts extends ModelCallPorts, and the hook gains one subscription dispatching modelCallEnded for a report whose durationMs is not null. SessionPanelProps already extends both, so the props builder and SessionPanel are unchanged.

## Commit 3: The Header

`src/session/views/EntryProgress.tsx`, props widened and a constant added:

```typescript
// Most turns wait less, and naming every one would make the header noise.
export const SHOW_WAIT_FROM_SECONDS = 10

export const EntryProgress = ({ lines, target, spend, wait, transcriptionMs }: {
  lines: ProgressLine[]
  target: string | null
  spend?: TurnSpendReport
  wait?: TurnWaitReport
  transcriptionMs?: number
})
```

`src/session/views/HistoryTurn.tsx`, ProgressEntry gains the same two props. HistoryTurn passes the entry's wait, and transcriptionMs read off the turn's first entry where it is a user entry.
