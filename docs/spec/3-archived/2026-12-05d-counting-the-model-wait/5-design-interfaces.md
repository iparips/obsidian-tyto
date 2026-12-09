---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Interfaces

Every signature the change adds, in build order. Both callbacks and the panel port default to doing nothing, so every existing construction stays as it is.

`src/engine/turn-progress-publisher.ts`, two constructor parameters appended after spentFn:

```typescript
readonly modelCallStartedFn: () => void = () => undefined,
readonly modelCallEndedFn: () => void = () => undefined,
```

`src/engine/turn/model-service.ts`, a constructor parameter inserted before the defaulted nowMsFn. Its one construction, in turn-runner-factory.ts, passes the factory's turnProgressPublisher.

```typescript
private turnProgressPublisher: TurnProgressPublisher,
```

`src/session/session-listeners.ts`, a channel and its report added:

```typescript
readonly modelCalls = new Listeners<ModelCallReport>()

export interface ModelCallReport {
  inFlight: boolean
}
```

SessionProgress.publisher() passes the two callbacks, publishing inFlight true and false. session-panel-props-builder.ts adds onModelCall to enginePanelProps and to EnginePanelProps.

`src/session/views/hooks/useModelCalls.ts`, new. Holds which call is running, so the count can key on it.

```typescript
export interface ModelCallPorts {
  onModelCall?(listener: (report: ModelCallReport) => void): () => void
}

// started counts calls begun this session, so each call is a new key
export interface ModelCallsSeen {
  started: number
  inFlight: boolean
}

export const useModelCalls = (ports: ModelCallPorts): ModelCallsSeen
```

SessionPanelProps extends ModelCallPorts. SessionPanel passes the result through HistoryList to PendingEntry.

`src/session/views/hooks/useWaitSeconds.ts`, new. Whole seconds since waitKey last changed, recomputed from the start each second, null while waitKey is null.

```typescript
export const useWaitSeconds = (
  waitKey: string | null,
  nowMsFn: () => number = () => performance.now(),
): number | null
```

`src/session/views/PendingEntry.tsx`, props widened and a constant added:

```typescript
export const SHOW_COUNT_FROM_SECONDS = 3

export const PendingEntry = ({ phase, modelCalls }: { phase: Phase; modelCalls: ModelCallsSeen })
```

The wait key is transcribing while transcribing, the call number while thinking with a call in flight, and null otherwise.
