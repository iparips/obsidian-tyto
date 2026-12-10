---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Interfaces

Every signature the change adds or changes, in build order. No new file in src: each block is a change to an existing one.

## Tool Choice

src/model/providers/types.ts gains the type, and ChatProvider.complete gains a last, optional parameter.

```typescript
// What a request lets the model do with the tools it lists.
export type ToolChoice = 'auto' | 'none'

export interface ChatProvider {
  complete(
    messages: ChatMessage[],
    tools: ToolSchema[],
    signal?: AbortSignal,
    listener?: ChatStreamListener,
    toolChoice?: ToolChoice,
  ): Promise<Outcome<ChatTurn>>
}
```

src/model/providers/mistral-provider.ts takes `toolChoice: ToolChoice = 'auto'` and sends it as tool_choice in place of the literal.

RetryingChatProvider and AccountFailureBreaker (Eval Provider) take the same parameter and pass it to the provider they wrap. Optional in the interface, so a wrapper that forgot it would still compile and send auto: each gains a test that it forwards it.

## Budget Message

src/model/prompt/budget-message.ts keeps `static build(budget: TurnBudget): ChatMessage`. The constants ROOM_LEFT and RUNNING_LOW become arrays of lines, and SPENT is added, holding the text in [2-prompt-text.md](2-prompt-text.md). The count line and the spent opening stay built from the budget, since they carry its numbers.

## Asking With Tools Off

src/engine/turn/model-service.ts gains one public method. askModel keeps its signature.

```typescript
// The summary on exhaustion: the tools stay listed, so the request matches the
// turn's others, and none may be called.
async askModelWithToolsOff(budget: TurnBudget): Promise<Outcome<ChatTurn>>
```

## The Ending

src/engine/turn/ending/turn-step-outcome.ts: EndedTurn gains a third constructor parameter, and TurnStepOutcomes.endedTurn passes it through.

```typescript
export class EndedTurn {
  constructor(
    readonly kind: TurnEndingKind,
    readonly outcome: Outcome<string>,
    // The model's words above the harness line, on an exhausted turn that got them.
    readonly closingSummary: string | null = null,
  ) {}
}

static endedTurn(
  kind: TurnEndingKind,
  outcome: Outcome<string>,
  closingSummary: string | null = null,
): EndedTurn
```

src/engine/turn/ending/turn-outcomes.ts: exhausted keeps its signature and gains the shorter text. One factory is added.

```typescript
// The summary is the record of the turn, so the line states only the fact (D4).
static exhaustedAfterSummary(maxIterations: number, summary: string): EndedTurn
```

src/engine/turn/ending/turn-result.ts: TurnResult gains the field, copied by ofEndedTurn. of takes it as a defaulted third argument, and aTurnResult (testUtils) passes one through, so a panel test can build an exhausted result with a summary without importing TurnOutcomes past the engine's index.

```typescript
readonly closingSummary: string | null
static of(kind: TurnEndingKind, outcome: Outcome<string>, closingSummary: string | null = null): TurnResult
```

src/engine/turn-ending-service.ts gains one method, appending the summary before building the ending.

```typescript
endTurnAsExhausted(
  answer: Outcome<ChatTurn>,
  maxIterations: number,
  notesWritten: readonly string[],
): EndedTurn
```

## The Panel

src/session/models/panel-action.ts gains one action.

```typescript
// An exhausted turn: the model's summary when the request for one succeeded,
// then the harness line.
| { type: 'turnExhausted'; summary: string | null; message: string }
```

PanelReducer.reduce handles it. SessionPanel and PanelRecorder dispatch it when `result.kind === TurnEndingKind.Exhausted` and the outcome has failed.

## The Eval Case Field

src/testUtils/evals/case/eval-case.ts and given-parser.ts gain the budget a case runs at. GIVEN_KEYS in case-groups.ts gains turn_step_budget.

```typescript
// Null runs the case at EVAL_MAX_TURN_STEPS.
turnStepBudget: number | null
```

EvalSettings.build reads `evalCase.turnStepBudget ?? EVAL_MAX_TURN_STEPS`. ParsedGiven gains the same field, which EvalCaseParser (Eval Case) already spreads into the case, and the default case in eval-case-builder.ts (testUtils) sets it null.

## Construction Sites

No signature changes in history-turn.ts, transcript-turn-section.ts or transcript-turn-step.ts: each list or helper gains Exhausted or the spent state. No constructor gains a parameter, so src/wiring is untouched. EndedTurn is built only through TurnStepOutcomes.endedTurn, whose default keeps every existing call.
