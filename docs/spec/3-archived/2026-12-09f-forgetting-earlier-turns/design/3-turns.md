---
created: 2026-12-10
updated: 2026-12-10
---

# The History As Turns

SessionRepository (Session) holds the conversation as turns, each its messages and its ending. The turn start (D6) and the ending (D8) are facts about the turn, so they live on it, not on a message. The refusal mark (D6) is a fact about one tool result, so it stays on ChatMessage, as today.

## In Memory

- EditEngine.runTurn calls startTurn(text), which opens a turn holding the utterance. Only startTurn opens one, so ModelService.correctAnswer, which appends a user message mid-turn, stays inside the turn it corrects.
- appendChatMessage adds to the open turn, which is always the last. Nothing is appended between turns today: every append after the utterance comes from the running turn.
- recordTurnEnding sets the last turn's ending, once. ConversationTurnRunner calls it through TurnEndingService.recordEnding, and EditEngine calls it when the runner fails to build. It runs before the turn's result reaches the panel, so the save the panel makes on that result carries it.
- No ChatMessage is rewritten and none is removed. A turn's ending is set on the turn record, once, after its messages.
- chatHistory() still returns every message in order, flattened, so the transcript, TrajectoryReader and every other reader is unchanged. sessionHistory() returns the turns, for the projection and the save.
- Messages appended before any turn opens, as a restore of an unmarked record does, sit in an unmarked prefix ahead of the first turn.
- currentTurnNumber counts the turns, plus the user messages in the unmarked prefix, whose turns cannot be told apart; at least one, as today. A correction therefore no longer counts (D12). EditEngine opens the turn before TurnRunnerFactory reads the number, so a live turn still counts itself.

## On Disk

The record stays a flat list of messages, so an older plugin reads it unchanged (D6). Each mark is an optional field, written only when set.

| Field      | On                                   | Means                                          |
| ---------- | ------------------------------------ | ---------------------------------------------- |
| startsTurn | The first message of each turn       | A turn opens here                              |
| turnEnding | The same message, once the turn ends | The turn's TurnEndingKind (Engine Turn Ending) |
| refused    | A tool result the harness refused    | Rebuilt through toolCallRefusal                |

StoredMessages.ofHistory writes the turns flat; StoredMessages.toHistory rebuilds them. The snapshot is rebuilt whole on every save, so an ending written onto the start message rewrites nothing in memory.

## How A Partly Marked Record Reads

- Messages before the first startsTurn are the unmarked prefix, sent whole, refusals included. A record from an older plugin, or from before this change, is all prefix.
- An older plugin that restores and saves a marked record writes four fields per message, so the marks go and the history is sent whole from then on.
- A turn saved mid-turn has no turnEnding. Only the reduced level reads the ending, and none gives the generic "Not done." line (D8).
- startsTurn on anything but a user message, refused on anything but a tool result, and a turnEnding naming no TurnEndingKind or sitting on a message without startsTurn, are each ignored.

## New Interfaces

src/model/history/history-turn.ts (new): one turn as stored. In model rather than session, since both SessionRepository and the projection read it.

```ts
export class HistoryTurn {
  private constructor(
    // The utterance first.
    readonly messages: readonly ChatMessage[],
    // Null while the turn runs, and for one saved before it ended.
    readonly ending: TurnEndingKind | null,
  ) {}

  static of(messages: readonly ChatMessage[], ending: TurnEndingKind | null): HistoryTurn
  getStoredSize(): number
}
```

src/model/history/session-history.ts (new)

```ts
export class SessionHistory {
  private constructor(
    // Restored from a record written before turns were marked.
    readonly unmarked: readonly ChatMessage[],
    readonly turns: readonly HistoryTurn[],
  ) {}

  static of(unmarked: readonly ChatMessage[], turns: readonly HistoryTurn[]): SessionHistory
  getMessages(): ChatMessage[]
}

Both take a private constructor and a static factory, as ChatMessage does. SessionRepository and StoredMessages call the factories, which keeps session inside the rule that only src/wiring constructs another package's class, the way it already builds messages through ChatMessage's factories.
```

src/session/session-repository.ts, existing class. The messages field gives way to the prefix and the turns; restored changes its second parameter.

```ts
  static restored(targetPath: string | null, history: SessionHistory): SessionRepository

  // Opens a turn on the user's utterance.
  startTurn(utterance: string): void

  sessionHistory(): SessionHistory

  // On the last turn, once. Nothing where no turn has opened.
  recordTurnEnding(kind: TurnEndingKind): void
```

appendChatMessage, chatHistory and currentTurnNumber keep their signatures. appendChatMessage and chatHistory keep their results; currentTurnNumber's changes only for a session holding a correction.

src/session/models/session-snapshot.ts, existing types.

```ts
export interface StoredMessage {
  role: ChatRole
  content: string
  toolCalls: { id: string; name: string; args: Record<string, unknown> }[]
  toolCallId: string
  // Each written only when set, so an unmarked message reads as an older plugin wrote it.
  refused?: boolean
  startsTurn?: boolean
  turnEnding?: string
}

export class StoredMessages {
  static ofHistory(history: SessionHistory): StoredMessage[]
  static toHistory(stored: readonly StoredMessage[]): SessionHistory
}
```

of and toMessage keep their signatures. of writes refused; toMessage rebuilds a refused result through toolCallRefusal.

src/engine/turn-ending-service.ts, existing class: recordEnding(kind: TurnEndingKind): void, calling sessionRepository.recordTurnEnding.

## Call Sites

- EditEngine.runTurn: startTurn(text) in place of appendChatMessage(ChatMessage.user(text)); recordTurnEnding(TurnEndingKind.Failed) where the runner fails to build.
- ConversationTurnRunner.recordEndingAndGetResult: turnEndingService.recordEnding(endedTurn.kind) beside the transcript's recordEnding. Its constructor is unchanged.
- SessionSnapshotFactory.of: messages from StoredMessages.ofHistory(sessions.sessionHistory()).
- SessionPanelPropsBuilder.buildFromSessionSnapshot (Wiring): SessionRepository.restored(null, StoredMessages.toHistory(stored.messages)), and countsIn takes stored.messages.length.
- The two test files calling restored with a message list, session-repository.test.ts and session-recorder.test.ts, pass SessionHistory.of(messages, []).
