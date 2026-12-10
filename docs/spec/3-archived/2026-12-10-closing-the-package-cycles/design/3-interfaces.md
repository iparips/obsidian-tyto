---
created: 2026-12-10
updated: 2026-12-10
---

# New Interfaces

In build order. A moved file whose contents change only in its imports is listed in [5-moves.md](5-moves.md), and the test fake in [4-recording-fake.md](4-recording-fake.md).

## The Transcript Port

src/engine/transcript-writing/transcript-writer.ts (new): what a turn writes to the transcript as it runs. The four signatures are today's, as TranscriptRepository (Session) declares them, with the defaulted parameters made required since engine always passes them.

```typescript
import { ChatMessage } from '../../model/providers/models/chat-message'
import { TokenUsage } from '../../model/providers/models/token-usage'
import { StreamTiming } from '../../model/providers/models/stream-timing'
import { TurnBudget } from '../../model/turn-budget'
import { TurnEndingKind } from '../../model/history/turn-ending-kind'
import { StepCharge } from './step-charge'

// One of the four things a model call is made of. The history is not one: it is
// already in SessionRepository, and a step cites the slice it was sent.
export type PartName = 'systemPrompt' | 'dateMessage' | 'sessionTarget'

// Declared here so the turn names no session class: the transcript is session
// state, and session implements this.
export interface TranscriptWriter {
  recordCall(
    parts: ReadonlyMap<PartName, string>,
    historyLength: number,
    budget: TurnBudget | null,
    earlierTurnsSent: readonly ChatMessage[] | null,
  ): void
  recordCallEnded(durationMs: number, usage: TokenUsage | null, streamTiming: StreamTiming): void
  recordCharge(charge: StepCharge): void
  recordEnding(kind: TurnEndingKind, historyLength: number): void
}
```

src/engine/transcript-writing/step-charge.ts (new file, moved class): StepCharge (Engine Transcript-Writing), moved out of transcript-record.ts with its comment and body unchanged.

```typescript
export class StepCharge {
  constructor(
    readonly charged: number,
    readonly usedAfter: number,
    readonly budget: number,
  ) {}
}
```

src/session/transcript/transcript-repository.ts, changed declaration: the class implements the port, and its methods keep their defaults.

```typescript
export class TranscriptRepository implements TranscriptWriter
```

ConversationTurnRunner, ModelService and TurnRunnerFactory (Engine Turn) change the type of their transcriptRepository parameter from TranscriptRepository to TranscriptWriter. The parameter names stay.

## The Retarget Events

src/engine/turn-progress-publisher.ts, changed constructor: retargetedFn becomes sessionRetargetedFn in the same slot, and turnRetargetedFn is appended after skillLoadedFn, before the first defaulted parameter.

```typescript
constructor(
  readonly publishModelAnswerFn: (text: string, sources: string[]) => void,
  // The session's note moved, whoever moved it: the next turn starts there.
  readonly sessionRetargetedFn: (path: string | null) => void,
  readonly instructionsResolvedFn: (chain: AgentsMdChain) => void,
  readonly skillLoadedFn: (name: string) => void,
  // A tool moved the running turn's target, so the turn now writes there.
  // Null when the tool opened a file that is not markdown: the session unbinds.
  readonly turnRetargetedFn: (path: string | null) => void,
  readonly runningLowFn: (text: string) => void = () => undefined,
  // the remaining defaulted parameters, unchanged
)
```

silent() passes a fifth no-op. The fifth slot was runningLowFn, whose type also takes one string, so a call site left unedited compiles with its warning callback in the turn-move slot. Every call site passing five or more arguments gains the new one in the same commit; [../7-tasks.md](../7-tasks.md) lists them.

src/engine/note-binding/workspace-note-locator.ts, a static method added to WorkspaceNoteLocator. locate calls it in place of its inline endsWith check.

```typescript
static isMarkdown(path: string): boolean
```

src/session/session-listeners.ts, changed interface:

```typescript
export interface RetargetReport {
  path: string | null
  // True when a tool moved the running turn's target. The next turn follows
  // either way.
  movesTurn: boolean
}
```

src/engine/edit-engine.ts, changed constructor: the fourth parameter, toolNoteOpening, and its comment go.

```typescript
constructor(
  private sessionRepository: SessionRepository,
  private currentTurnRunnerFactory: TurnRunnerFactory,
  private turnProgressPublisher: TurnProgressPublisher,
)
```

src/commands/opened-note-wait.ts, changed constructor: the third parameter, toolNoteOpening, and its comment go.

```typescript
constructor(
  private app: App,
  private timeoutMs: number = OPEN_TIMEOUT_MS,
)
```
