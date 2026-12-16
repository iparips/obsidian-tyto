---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: ToolDispatcher's Parts, And The Renames

Paths are under src/engine.

Each of the five is turn-scoped and built in ToolDispatcherFactory.build (E9). AskUserTool is the fifth: with the four out, ToolDispatcher still ran to 123 lines, and ask_user was the one other tool it ran itself.

tool-call-gate.ts (new):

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
  // Publishes the command's step, follows the note it opened, and refuses a
  // command that opened nothing. moveIfOpened, which it calls, is private.
  followCommand(noteOpenedByObsidianCommand: NoteOpenedByObsidianCommand): Promise<ToolCallOutcome>
}
```

tools/ask-user-tool.ts (new):

```typescript
export class AskUserTool {
  constructor(
    private userQuestionService: UserQuestionService,
    private turnProgressPublisher: TurnProgressPublisher,
  )

  ask(call: ToolCall): Promise<ToolCallOutcome>
}
```

turn/tool-dispatcher-factory.ts (new), session-scoped, built in src/wiring and passed to TurnRunnerFactory:

```typescript
export class ToolDispatcherFactory {
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    private targetNoteWriter: TargetNoteWriter,
    private harnessToolsService: HarnessToolsService,
    private turnProgressPublisher: TurnProgressPublisher,
    private noteOpener: NoteOpener | null,
  )

  build(repository: CurrentTurnRepository, cancellation: TurnCancellationController, askers: TurnAskersService): ToolDispatcher
}
```

tool-dispatcher.ts, constructor changed: noteEditTool, harnessToolsService, turnProgressPublisher, currentTurnRepository, cancellationController and noteChoiceService keep their order; userQuestionService leaves with AskUserTool; toolCallGate, answerFromSearchTool, skillLoadTool, targetNoteMover and askUserTool follow; noteOpener stays last.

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

ToolCallExecutor gains a private runOrRefuse, NoteEditTool a private static refusalOf, and SearchToolsService a private recordFoundPaths. Being private, their signatures are the builder's, within four parameters.
