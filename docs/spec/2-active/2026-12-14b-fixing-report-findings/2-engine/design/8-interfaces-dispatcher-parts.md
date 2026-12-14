---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: ToolDispatcher's Parts, And The Renames

Paths are under src/engine.

tool-call-gate.ts (new), turn-scoped, built in ToolDispatcher's constructor:

```typescript
export class ToolCallGate {
  constructor(
    private harnessToolsService: HarnessToolsService,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  )

  // A name no schema defines, or an argument missing or mistyped. Null lets it run.
  findCallRefusal(call: ToolCall): ToolCallOutcome | null
  // A guarded call whose declared skills this session has not read.
  findSkillsRefusal(call: ToolCall): ToolCallOutcome | null
}
```

tools/answer-from-search-tool.ts (new):

```typescript
export class AnswerFromSearchTool {
  constructor(
    private harnessToolsService: HarnessToolsService,
    private sessionRepository: SessionRepository,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  )

  answer(call: ToolCall): ToolCallOutcome
}
```

tools/skill-load-tool.ts (new):

```typescript
export class SkillLoadTool {
  constructor(
    private skillRepository: SkillRepository,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  )

  load(call: ToolCall): Promise<string>
}
```

note-binding/target-note-mover.ts (new):

```typescript
export class TargetNoteMover {
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  )

  // False when the path will not resolve: the session moved, the turn cannot write.
  moveTo(path: string): Promise<boolean>
  // A command that opened nothing moved nothing, which is not a failure.
  moveIfOpened(path: string | null): Promise<boolean>
}
```

Renames, each a whole-repo rename per the skill's Completing A Rename:

| Today                    | New                    | File                                        |
| ------------------------ | ---------------------- | ------------------------------------------- |
| HarnessResult            | HarnessToolOutcome     | tools/outcomes/harness-tool-outcome.ts      |
| TextResult               | TextReturned           | tools/outcomes/harness-tool-outcomes.ts     |
| ChoiceResult             | ChoiceOffered          | tools/outcomes/harness-tool-outcomes.ts     |
| OpenNoteResult           | NoteOpenRequested      | tools/outcomes/harness-tool-outcomes.ts     |
| ObsidianCommandRanResult | ObsidianCommandRan     | tools/outcomes/harness-tool-outcomes.ts     |
| HarnessResultKind        | HarnessToolOutcomeKind | tools/outcomes/harness-tool-outcome-kind.ts |
| SearchAnswerVerdict      | ReplyCorrection        | turn/ending/reply-correction.ts             |
| ApplyResult              | WriteOutcome           | note-editing/target-note-writer.ts          |
| TurnResult (E2)          | TurnEnding             | turn/ending/turn-ending.ts                  |

ToolCallExecutor gains a private runOrRefuse, NoteEditTool a private static refusalOf, ConversationTurnRunner a private runUntilEnded, and SearchToolsService a private recordFoundPaths. Being private, their signatures are the builder's, within four parameters.
