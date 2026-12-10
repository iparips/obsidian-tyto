---
created: 2026-12-10
updated: 2026-12-10
---

# The Recording Fake

The five engine tests that read the transcript back get a fake of TranscriptWriter (Engine Transcript-Writing, new) rather than moving to session (D8). It lives in a folder of its own because the testUtils root already holds 11 files.

src/testUtils/transcript-writing/fake-transcript-writer.ts (new): records each write as it arrived, so an engine test reads back what the engine wrote rather than what session derives from it.

```typescript
export class FakeTranscriptWriter implements TranscriptWriter {
  readonly calls: WrittenCall[] = []
  readonly callsEnded: WrittenCallEnd[] = []
  readonly charges: StepCharge[] = []
  readonly endings: WrittenEnding[] = []
}
```

Public arrays follow FakeCommandRegistry.executed (testUtils). Each method pushes one value and returns.

TranscriptRepository drops a recordCallEnded or recordCharge that arrives with no step open; the fake records every one. The two agree, because ModelService (Engine Turn) records the call before it ends it, at model-service.ts:43 and :55, and nothing else in engine ends a call.

src/testUtils/transcript-writing/written-call.ts (new):

```typescript
export class WrittenCall {
  constructor(
    readonly parts: ReadonlyMap<PartName, string>,
    readonly historyLength: number,
    readonly budget: TurnBudget | null,
    readonly earlierTurnsSent: readonly ChatMessage[] | null,
  ) {}
}
```

src/testUtils/transcript-writing/written-call-end.ts (new). The default matches ProviderCall (Session Transcript), so a test asserting a call that never streamed reads as today's did.

```typescript
export class WrittenCallEnd {
  constructor(
    readonly durationMs: number,
    readonly usage: TokenUsage | null,
    readonly streamTiming: StreamTiming = new NoChunkArrived(),
  ) {}
}
```

src/testUtils/transcript-writing/written-ending.ts (new):

```typescript
export class WrittenEnding {
  constructor(
    readonly kind: TurnEndingKind,
    readonly historyLength: number,
    // How many calls had been written when the turn ended, across the session.
    readonly callsBefore: number,
  ) {}
}
```

EnginePartsOptions.transcript (testUtils) changes type to TranscriptWriter, and anEngine defaults it to a new FakeTranscriptWriter.
