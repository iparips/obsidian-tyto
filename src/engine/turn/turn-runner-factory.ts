import { SkillRepository } from '../../skills'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { NoteEditTool } from '../tools/note-edit-tool'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { TargetNoteResolver } from '../note-binding/target-note-resolver'
import { ToolDispatcher } from '../tool-dispatcher'
import { ConversationTurnRunner } from './conversation-turn-runner'
import { CurrentTurnRepository } from './repositories/current-turn-repository'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { TurnCancellationController } from './turn-cancellation-controller'
import { NoteChoiceService } from '../waiting/note-choice-service'
import { NoteOpener } from '../note-binding/note-opener'
import { NotesChosenByUserRepository } from './repositories/notes-chosen-by-user-repository'
import { UserQuestionService } from '../waiting/user-question-service'
import { SessionRepository } from '../session-repository'
import { TranscriptWriter } from '../transcript-writing/transcript-writer'
import { Attempt, Outcomes } from '../../shared/models/outcome'
import { TurnEndingService } from '../turn-ending-service'
import { ModelService } from './model-service'
import { TurnOpener } from './turn-opener'
import { ModelCaller } from './model-caller'
import { ModelRequestFactory } from './model-request-factory'
import { ToolCallExecutor } from './tool-call-executor'
import { DailyNoteFormatReader } from '../../search'

// Holds what outlives a turn and builds what does not, so the turn-scoped
// boundary is one class rather than a convention spread across the loop.
export class TurnRunnerFactory {
  private readonly turnOpener: TurnOpener

  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    private targetNoteWriter: TargetNoteWriter,
    private harnessToolsService: HarnessToolsService,
    private turnProgressPublisher: TurnProgressPublisher,
    private modelCaller: ModelCaller,
    private turnEnding: TurnEndingService,
    // Null where nothing can open a note, which is every test that exercises the
    // guards rather than the workspace.
    private noteOpener: NoteOpener | null = null,
    // Built per turn because it takes the turn's cancellation, so a parked
    // choice settles on a cancel rather than parking the loop forever (NFR2).
    // The set it records into comes from the turn, so what the user chose dies
    // with the write they consented to (FR5).
    private buildNoteChoiceFn: (
      cancellationController: TurnCancellationController,
      notesChosenByUser: NotesChosenByUserRepository,
    ) => NoteChoiceService,
    private buildUserQuestionFn: (
      cancellationController: TurnCancellationController,
    ) => UserQuestionService,
    // Session-scoped like the history it indexes into, so a turn records into
    // the store the panel reads.
    private transcriptRepository: TranscriptWriter,
    // Read per turn rather than snapshotted, so an edit in settings reaches the
    // next turn of a session already open.
    private readMaxIterationsFn: () => number | undefined = () => undefined,
    // Read once per turn, and only with search on. Null dates no note.
    private dailyNoteFormatReader: DailyNoteFormatReader | null = null,
  ) {
    // Assigned here, not as a field initialiser: bun build emits initialisers
    // before parameter properties are set, so one would read them undefined.
    this.turnOpener = new TurnOpener(
      targetNoteResolver,
      skillRepository,
      dailyNoteFormatReader,
      harnessToolsService.hasSearchEnabled(),
    )
  }

  // Opened on the utterance EditEngine has already recorded, so a turn that
  // cannot open still leaves the history holding what was said to it.
  async build(): Promise<Attempt<ConversationTurnRunner>> {
    const opened = await this.turnOpener.open(this.sessionRepository.currentTurnNumber())
    if (opened.hasFailed()) return Outcomes.failure(opened.step, opened.message)
    return Outcomes.success(this.buildTurn(opened.value, new TurnCancellationController()))
  }

  private buildTurn(
    repository: CurrentTurnRepository,
    cancellationController: TurnCancellationController,
  ): ConversationTurnRunner {
    return new ConversationTurnRunner(
      repository,
      cancellationController,
      this.modelServiceFor(repository, cancellationController),
      this.executorFor(repository, cancellationController),
      this.turnEnding,
      this.turnProgressPublisher,
      this.transcriptRepository,
      this.readMaxIterationsFn(),
    )
  }

  private modelServiceFor(
    repository: CurrentTurnRepository,
    cancellationController: TurnCancellationController,
  ): ModelService {
    return new ModelService(
      this.sessionRepository,
      cancellationController,
      new ModelRequestFactory(repository, this.harnessToolsService, this.targetNoteWriter),
      this.modelCaller,
      this.transcriptRepository,
    )
  }

  // The dispatcher's only reader, so the executor is what the turn is handed.
  private executorFor(
    repository: CurrentTurnRepository,
    cancellationController: TurnCancellationController,
  ): ToolCallExecutor {
    const askers = this.askersFor(cancellationController, repository.notesChosenByUser)
    return new ToolCallExecutor(
      this.sessionRepository,
      repository,
      this.dispatcherFor(repository, cancellationController, askers),
      this.turnProgressPublisher,
    )
  }

  private askersFor(
    turnCancellation: TurnCancellationController,
    notesChosenByUser: NotesChosenByUserRepository,
  ): TurnAskersService {
    return {
      noteChoiceService: this.buildNoteChoiceFn(turnCancellation, notesChosenByUser),
      userQuestionService: this.buildUserQuestionFn(turnCancellation),
    }
  }

  private dispatcherFor(
    repository: CurrentTurnRepository,
    cancellationController: TurnCancellationController,
    askers: TurnAskersService,
  ): ToolDispatcher {
    return new ToolDispatcher(
      this.sessionRepository,
      this.targetNoteResolver,
      this.skillRepository,
      new NoteEditTool(this.targetNoteWriter, repository, askers.noteChoiceService),
      this.harnessToolsService,
      this.turnProgressPublisher,
      repository,
      cancellationController,
      askers.noteChoiceService,
      askers.userQuestionService,
      this.noteOpener,
    )
  }
}

// The two things a turn parks on, built together so a cancellation reaches both
// or neither.
interface TurnAskersService {
  noteChoiceService: NoteChoiceService
  userQuestionService: UserQuestionService
}
