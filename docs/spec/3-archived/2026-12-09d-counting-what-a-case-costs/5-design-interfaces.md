---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Interfaces

The mark and the refusal counts, every signature in build order. New files are marked (new); the rest are additions to existing files.

## Marking A Refusal

src/model/providers/models/chat-message.ts, a constructor parameter appended with a default, so the five existing factories stay as they are, plus a factory and a query:

```typescript
private readonly refused = false,

// A tool result the harness refused, so the eval suite counts it without reading the text.
static toolCallRefusal(toolCallId: string, reason: string): ChatMessage
isRefusal(): boolean
```

src/engine/tool-call-outcome.ts, a method. Refused builds ChatMessage.toolCallRefusal(toolCallId, result), anything else toolCallResult:

```typescript
buildChatMessage(toolCallId: string): ChatMessage
```

src/engine/turn/tool-call-executor.ts changes no signature: refuse calls toolCallRefusal, and executeToolCall appends toolCallOutcome.buildChatMessage(call.id). The comment above StoredMessages in session-snapshot.ts becomes: ChatMessage has six factories and five fields, the record holds four of them, and a stored refusal is rebuilt as a plain result.

## Carrying It Into The Run

src/testUtils/evals/run/run-record.ts, a field on RecordedToolCall, and src/testUtils/evals/run-record-builder.ts, a defaulted parameter:

```typescript
refused: boolean

export const aRecordedCall = (name: string, args: Record<string, unknown> = {}, result = '', refused = false): RecordedToolCall
```

## Refusal Kinds And Counts

src/testUtils/evals/spend/refusal-kinds.ts (new), sorting a marked result's text by the start of the reasons below:

```typescript
export type RefusalKind = 'skills' | 'noteNotChosen' | 'repeatedLookup' | 'anchor' | 'other'
// The order every page lists them in.
export const REFUSAL_KINDS: readonly RefusalKind[] = [
  'skills',
  'noteNotChosen',
  'repeatedLookup',
  'anchor',
  'other',
]

export class RefusalKinds {
  static getKindOf(reason: string): RefusalKind
  // 'skills', 'note not chosen', 'repeated lookup', 'anchor', 'other'
  static describe(kind: RefusalKind): string
}
```

| Kind           | Matches                                                                                                     | Produced by (Engine)          |
| -------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------- |
| skills         | starts "this vault defines skills, so every call", "no skill in this vault is named", "call load_skill for" | SkillDeclarationNotSatisfied  |
| noteNotChosen  | contains " was not chosen by the user this turn"                                                            | ToolDispatcher.refuseUnchosen |
| repeatedLookup | starts "You sent this call already this turn"                                                               | ToolCallExecutor              |
| anchor         | starts "anchor ", and contains " not found in " or " matches multiple places in "                           | NoteEditTool                  |
| other          | any other marked result                                                                                     | the rest                      |

src/testUtils/evals/spend/refusal-counts.ts (new), a value counting marked calls by kind:

```typescript
export class RefusalCounts {
  private constructor(private readonly byKind: ReadonlyMap<RefusalKind, number>) {}
  static of(calls: readonly RecordedToolCall[]): RefusalCounts
  static sum(counts: readonly RefusalCounts[]): RefusalCounts
  getCount(kind: RefusalKind): number
  getTotal(): number
}
```

The figures built from these counts, the price table and CaseTally.getSpend are in [5-design-spend.md](5-design-spend.md).
