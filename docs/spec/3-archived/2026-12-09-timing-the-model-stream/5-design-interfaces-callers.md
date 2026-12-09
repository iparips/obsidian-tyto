---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: New Interfaces In The Callers

What engine, session and the eval suite add, after the model types in [5-design-interfaces-model.md](5-design-interfaces-model.md).

## Engine

src/engine/turn/reply-stopwatch.ts (new): built by ModelService per call, beside the signal. engine/turn's root already holds 11 files; this is its 12th, and its only reader is ModelService.

```typescript
export class ReplyStopwatch implements ChatStreamListener {
  constructor(private nowMsFn: () => number) {}
  markRequestSent(): void
  markChunkArrived(kind: StreamChunkKind): void
  getTiming(): StreamTiming
}
```

src/engine/turn/model-service.ts: askModel builds the stopwatch and passes it as complete's fourth argument; the private recordCallEnded gains streamTiming as its last parameter. No constructor change.

## Session

src/session/transcript/models/transcript-record.ts, ProviderCall gains a field, appended and defaulted so test fakes that never stream keep their constructions.

```typescript
export class ProviderCall {
  constructor(
    readonly durationMs: number,
    readonly usage: TokenUsage | null,
    readonly streamTiming: StreamTiming = new NoChunkArrived(),
  ) {}
  getFirstAnswerMs(): number | null
  // Null without usage, with no chunk, or over a zero interval.
  getOutputTokensPerSecond(): number | null
}
```

src/session/transcript/transcript-repository.ts: recordCallEnded(durationMs, usage, streamTiming: StreamTiming = new NoChunkArrived()).

src/session/transcript/models/token-rate.ts (new): the one place a rate becomes text, as Seconds is for a duration. 146.7 reads "147 tok/s".

```typescript
export class TokenRate {
  static of(tokensPerSecond: number): string
}
```

src/session/transcript/models/stream-medians.ts (new): read by TranscriptMetadata and SummaryMarkdown.

```typescript
export class StreamMedians {
  // Each null where no call reached one.
  private constructor(
    readonly firstAnswerMs: number | null,
    readonly outputTokensPerSecond: number | null,
  ) {}
  static of(calls: readonly ProviderCall[]): StreamMedians
}
```

src/session/transcript/transcript-call-line.ts: one public method added, the duration and first answer, read by the Call line and the no-reply line.

```typescript
static describeWait(providerCall: ProviderCall): string
```

## Eval Suite

src/testUtils/evals/run/run-record.ts: RunRecord gains providerCalls: readonly ProviderCall[], appended. TurnDriver.drive fills it from run.transcript.recordedSteps(); aRunRecord defaults it to [].

RetryingChatProvider and AccountFailureBreaker: complete takes listener and passes it to every inner complete.
