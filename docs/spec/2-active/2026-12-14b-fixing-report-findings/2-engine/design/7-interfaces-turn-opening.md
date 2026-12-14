---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: Opening A Turn

Paths are under src/engine.

note-binding/target-resolution.ts, a type added:

```typescript
// A resolution a turn can open on: a note, or none bound.
export type OpenableResolution = TargetResolved | NoNoteBound
```

turn/repositories/current-turn-repository.ts, constructor changed:

```typescript
constructor(
  resolution: OpenableResolution,
  private readonly vaultSkills: readonly Skill[] = [],
  readonly pathsReturnedByVault: PathsReturnedByVaultRepository = new PathsReturnedByVaultRepository(),
  private readonly skillsRead: SkillsReadRepository = new SkillsReadRepository(),
  readonly turnNumber: number = 1,
  readonly dailyNoteFormat: DailyNoteFormat | null = null,
)
```

turn/turn-opener.ts (new), session-scoped, built in TurnRunnerFactory's constructor:

```typescript
export class TurnOpener {
  // Session-scoped: a note found in one turn can be opened in the next.
  private readonly pathsReturnedByVault = new PathsReturnedByVaultRepository()
  private readonly skillsRead = new SkillsReadRepository()

  constructor(
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    private dailyNoteFormatReader: DailyNoteFormatReader | null,
    private searchEnabled: boolean,
  )

  open(turnNumber: number): Promise<Attempt<CurrentTurnRepository>>
}
```

turn/turn-runner-factory.ts, constructor changed (E3 suppresses max-params):

```typescript
constructor(
  private sessionRepository: SessionRepository,
  private targetNoteResolver: TargetNoteResolver,
  private skillRepository: SkillRepository,
  private targetNoteWriter: TargetNoteWriter,
  private harnessToolsService: HarnessToolsService,
  private turnProgressPublisher: TurnProgressPublisher,
  private modelCaller: ModelCaller,
  private turnEnding: TurnEndingService,
  private noteOpener: NoteOpener | null = null,
  private buildNoteChoiceFn: (c: TurnCancellationController, n: NotesChosenByUserRepository) => NoteChoiceService,
  private buildUserQuestionFn: (c: TurnCancellationController) => UserQuestionService,
  private transcriptRepository: TranscriptWriter,
  private readMaxIterationsFn: () => number | undefined = () => undefined,
  private dailyNoteFormatReader: DailyNoteFormatReader | null = null,
)
```

Its constructor body builds the TurnOpener and the ToolDispatcherFactory from these fields, so neither adds a parameter. noteOpener is read only by the ToolDispatcherFactory.
