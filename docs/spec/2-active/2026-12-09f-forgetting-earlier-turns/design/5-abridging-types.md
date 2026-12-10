---
created: 2026-12-10
updated: 2026-12-10
---

# The Projection's Types

How the levels in [4-levels.md](4-levels.md) are built, and where ModelService calls them.

## The Package

src/model/history (new) holds the stored history's shape and what a request makes of it. HistoryTurn and SessionHistory come from [3-turns.md](3-turns.md); this file adds the rest. ModelService imports HistoryAbridger from here, and SessionRepository imports the two values.

Every type here keeps the ChatMessage instance of any message it leaves unchanged. That is how AbridgedHistory knows whether anything was cut.

## New Interfaces

In build order.

src/model/history/abridged-text.ts: the wording abridging adds.

```ts
export const CLIPPED_RESULT_LENGTH = 500
export const CLIPPED_ARGUMENT_LENGTH = 300

export class AbridgedText {
  static clipResult(content: string): string
  static describeArgument(value: string): string
  static buildEndingLine(kind: TurnEndingKind | null): string
  static buildSourcesLine(sources: readonly string[]): string
}
```

src/model/history/history-turn.ts, the class 3-turns.md adds: three methods, one per level, each landing in its level's commit.

```ts
  withRefusalsShortened(): HistoryTurn
  withLongContentClipped(): HistoryTurn
  withOnlyUtteranceAndReply(): HistoryTurn
```

src/model/history/abridged-history.ts

```ts
export class AbridgedHistory {
  constructor(
    // The unmarked prefix whole, then each finished turn at its level.
    readonly earlierTurns: readonly ChatMessage[],
    readonly currentTurn: readonly ChatMessage[],
    readonly cutsAnything: boolean,
  ) {}

  getMessages(): ChatMessage[]
  // Null where nothing was cut, so the transcript writes no second copy of the stored history.
  getEarlierTurnsIfCut(): readonly ChatMessage[] | null
}
```

src/model/history/history-abridger.ts

```ts
export const TURN_SIZE_CAP = 20_000

export class HistoryAbridger {
  // The last turn is the current one: EditEngine opens it before ModelService is first asked.
  static abridge(history: SessionHistory): AbridgedHistory
}
```

## Where It Is Called

src/engine/turn/model-service.ts, existing class: askModel abridges once per ask and hands the result on.

```ts
  // Abridges sessionHistory() and carries the messages in the ModelRequest.
  async askModel(budget: TurnBudget): Promise<Outcome<ChatTurn>>

  // Gains the history the request carries, in place of reading SessionRepository itself.
  private async requestForModel(
    budget: TurnBudget,
    chatHistory: readonly ChatMessage[],
  ): Promise<ModelRequest>

  // historyLength is now getHistoryLength(), the stored length, not the request's.
  private recordCall(parts: ModelRequestParts, history: AbridgedHistory, budget: TurnBudget): void
```

ModelRequest, PromptFactory and ModelRequestParts are unchanged: the request's chatHistory is now the abridged one.

## Landing It A Level At A Time

Each level is one commit, per [../7-tasks.md](../7-tasks.md). Until the clip commit, every finished turn takes withRefusalsShortened; the clip commit adds level two, the reduce commit level three, and the cap commit the size check. A test pinning what a turn two or more back sends is rewritten by the commit that changes that turn's level, and says so in its message.
