---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: New Interfaces

The types and signatures [5-design-budget-line.md](5-design-budget-line.md) introduces, in build order.

src/model/turn-budget.ts (new): what one request says of the turn's allowance.

```typescript
// An interface rather than a class, so the engine can supply one without
// constructing a model type outside src/wiring.
export interface TurnBudget {
  readonly callsLeft: number
  readonly allowance: number
  readonly batchedCallCost: number
  readonly runningLow: boolean
}
```

src/model/prompt/budget-message.ts (new).

```typescript
export class BudgetMessage {
  static build(budget: TurnBudget): ChatMessage
}
```

Changed signatures on existing types, each a parameter appended at the end:

```typescript
// src/engine/turn/spending/iteration-counter.ts, a method added
budget(): TurnBudget

// src/model/model-request.ts, a constructor parameter appended after today
readonly budget: TurnBudget

// src/model/prompt/model-request-parts.ts, a constructor parameter appended;
// asMessagesAround puts it between dateMessage and sessionTarget
readonly budgetMessage: ChatMessage

// src/engine/turn/model-service.ts
askModel(budget: TurnBudget): Promise<Outcome<ChatTurn>>

// src/session/transcript/transcript-repository.ts
recordCall(parts: ReadonlyMap<PartName, string>, historyLength: number, budget: TurnBudget | null = null): void

// src/session/transcript/models/transcript-record.ts, RecordedTurnStep
readonly budget: TurnBudget | null = null
```

IterationCounter's running-low test moves into a private isRunningLow(), which both budget() and justRanLow() read, so the panel and the model share one threshold. justRanLow keeps its once-only latch.

src/testUtils/builders.ts gains aTurnBudget(overrides), a full budget of 20 by default.
