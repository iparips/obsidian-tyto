---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: New Interfaces

Every signature the change adds, in build order. The design is in [5-design-timing-each-model-call.md](5-design-timing-each-model-call.md).

## Model Providers

src/model/providers/models/token-usage.ts: TokenUsage (Model Providers, new), what one chat reply was charged in tokens.

```typescript
export class TokenUsage {
  constructor(
    readonly prompt: number,
    readonly completion: number,
  ) {}
}
```

src/model/providers/models/chat-turn.ts: ChatTurn (Model Providers) gains a field and a method. The private constructor takes usage last, defaulting to null, so both factories are unchanged.

```typescript
  // Null where the response carried none, so a step never renders an invented zero.
  readonly usage: TokenUsage | null

  withUsage(usage: TokenUsage | null): ChatTurn
```

src/model/providers/mistral-mapper.ts: MistralMapper (Model Providers) gains a wire type and a method. MistralProvider.complete calls it on data.usage and passes the result to withUsage; its own signature is unchanged.

```typescript
export interface ApiUsage {
  prompt_tokens?: number
  completion_tokens?: number
}

  // Null unless both counts are numbers: half a usage would render as a fact.
  static toTokenUsage(usage: ApiUsage | undefined): TokenUsage | null
```

## Session Transcript

src/session/transcript/models/seconds.ts: Seconds (Session Transcript, new), the one place a duration becomes text.

```typescript
export class Seconds {
  // 3400 reads "3.4 s".
  static of(durationMs: number): string
}
```

src/session/transcript/models/transcript-record.ts: ProviderCall (Session Transcript, new), and RecordedTurnStep (Session Transcript) gains a field and a method. withProgressLines and withCharge carry the field across.

```typescript
// How long the step's provider call ran, and what it was charged in tokens.
export class ProviderCall {
  constructor(
    readonly durationMs: number,
    readonly usage: TokenUsage | null,
  ) {}
}

  // Last constructor parameter, defaulting to null: set after the call ends.
  readonly providerCall: ProviderCall | null

  withProviderCall(providerCall: ProviderCall): RecordedTurnStep
```

src/session/transcript/transcript-repository.ts: TranscriptRepository (Session Transcript) gains a method. Plain values in, so the engine constructs no session class.

```typescript
  // Called from ModelService once complete returns, whatever it returned. With
  // no open step it records nothing, as recordCharge does.
  recordCallEnded(durationMs: number, usage: TokenUsage | null): void
```

## Engine Turn

src/engine/turn/model-service.ts and src/engine/turn/turn-runner-factory.ts: ModelService and TurnRunnerFactory (Engine Turn) each gain a trailing constructor parameter. The factory passes its own to ModelService.

```typescript
    // Milliseconds from an arbitrary origin, read either side of complete.
    private nowMsFn: () => number = () => performance.now(),
```

## Session Panel

src/session/models/panel-state.ts and panel-action.ts: the user and error entries, and the transcript and failed actions, gain one optional field each. They are wire shapes persisted in the session record, so a plain number.

```typescript
  // How long the transcription call ran. Absent on a typed utterance.
  transcriptionMs?: number
```

src/session/views/hooks/useRecording.ts: RecordingPorts gains a port, and useRecording's runTurnFn gains a parameter. SessionPanel.runTurn takes it and puts it on the transcript action.

```typescript
  // Read either side of transcribe. Absent, the hook reads performance.now.
  nowMsFn?: () => number

  runTurnFn: (text: string, transcriptionMs?: number) => Promise<void>
```

## Session Transcript Lines

src/session/transcript/models/transcript-turn.ts and transcript-entry-lines.ts: TranscriptTurn (Session Transcript) gains a method, and TranscriptEntryLines.transcription (Session Transcript, new) is public so TranscriptTurnSection can write the line beneath the utterance.

```typescript
  // Absent on a typed utterance, and on a turn restored from before calls were timed.
  transcriptionMs(): number | undefined

  // Only a spoken utterance, or its failed transcription, carries a time.
  static transcription(transcriptionMs: number | undefined): string[]
```

## Test Utilities

src/testUtils/builders.ts: aClock (testUtils, new), and EnginePartsOptions gains nowMsFn, which anEngine passes to TurnRunnerFactory.

```typescript
// Returns each reading in turn, then repeats the last.
export const aClock = (...readingsMs: number[]): (() => number)
```
