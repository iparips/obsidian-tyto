---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: The Publisher And The Model Call

In build order across [7-interfaces-turn-opening.md](7-interfaces-turn-opening.md) and [8-interfaces-dispatcher-parts.md](8-interfaces-dispatcher-parts.md). Bodies stay out; the unit-test plan's pseudocode says what each does. Paths are under src/engine.

turn-progress-publisher.ts, changed from a class to an interface (E1):

```typescript
export interface TurnProgressPublisher {
  publishModelAnswer(text: string, sources: string[]): void
  // The session's note moved, whoever moved it: the next turn starts there.
  publishSessionRetargeted(path: string | null): void
  publishInstructionsResolved(chain: AgentsMdChain): void
  publishSkillLoaded(name: string): void
  // Null when the tool opened a file that is not markdown: the session unbinds.
  publishTurnRetargeted(path: string | null): void
  publishRunningLow(text: string): void
  publishProgressLine(step: ProgressLine): void
  publishSpend(used: number, budget: number): void
  publishModelCallStarted(): void
  publishModelCallEnded(durationMs: number): void
}
```

silent-turn-progress-publisher.ts (new), replacing `TurnProgressPublisher.silent()`:

```typescript
export class SilentTurnProgressPublisher implements TurnProgressPublisher {
  // every method of the interface, each returning undefined
}
```

turn/model-caller.ts (new), session-scoped, built in wiring:

```typescript
export class ModelCaller {
  constructor(
    private modelProvider: ChatProvider,
    private turnProgressPublisher: TurnProgressPublisher,
    private transcriptRepository: TranscriptWriter,
    private nowMsFn: () => number = () => performance.now(),
  )

  call(
    messages: ChatMessage[],
    tools: ToolSchema[],
    signal: AbortSignal,
    toolChoice: ToolChoice,
  ): Promise<Outcome<ChatTurn>>
}
```

turn/model-request-factory.ts (new), turn-scoped, built in TurnRunnerFactory.modelServiceFor:

```typescript
export class ModelRequestFactory {
  constructor(
    private currentTurnRepository: CurrentTurnRepository,
    private harnessToolsService: HarnessToolsService,
    private targetNoteWriter: TargetNoteWriter,
  )

  build(budget: TurnBudget, chatHistory: readonly ChatMessage[]): Promise<ModelRequest>
  getToolSchemas(): ToolSchema[]
}
```

turn/model-service.ts, constructor changed:

```typescript
constructor(
  private sessionRepository: SessionRepository,
  private turnCancellationController: TurnCancellationController,
  private modelRequestFactory: ModelRequestFactory,
  private modelCaller: ModelCaller,
  private transcriptRepository: TranscriptWriter,
)
```
