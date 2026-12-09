import { SkillRepository } from '../../skills/skill-repository'
import { SkillsReadRepository } from '../../skills/skills-read-repository'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { NoteEditTool } from '../tools/note-edit-tool'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { TargetNoteResolver } from '../note-binding/target-note-resolver'
import { ToolDispatcher } from '../tool-dispatcher'
import { ConversationTurnRunner } from './conversation-turn-runner'
import { CurrentTurnRepository } from './current-turn-repository'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { TurnCancellationController } from './turn-cancellation-controller'
import { NoteChoiceService } from '../waiting/note-choice-service'
import { NoteOpener } from '../note-binding/note-opener'
import { NotesChosenByUserRepository } from './notes-chosen-by-user-repository'
import { PathsReturnedByVaultRepository } from './paths-returned-by-vault-repository'
import { NotesOpenedCounter } from './notes-opened-counter'
import { UserQuestionService } from '../waiting/user-question-service'
import { SessionRepository } from '../../session/session-repository'
import { TranscriptRepository } from '../../session/transcript/transcript-repository'
import { Attempt, Outcomes } from '../../shared/models/outcome'
import { ChatProvider } from '../../model/providers/types'
import { TurnEndingService } from '../turn-ending-service'
import { ModelService } from './model-service'
import { ToolCallExecutor } from './tool-call-executor'
import { DailyNoteFormatReader } from '../../search/daily-notes/daily-note-format-reader'
import { DailyNoteFormat } from '../../search/daily-notes/daily-note-format'

// Holds what outlives a turn and builds what does not, so the turn-scoped
// boundary is one class rather than a convention spread across the loop.
export class TurnRunnerFactory {
  constructor(
    private sessionRepository: SessionRepository,
    private targetNoteResolver: TargetNoteResolver,
    private skillRepository: SkillRepository,
    private targetNoteWriter: TargetNoteWriter,
    private harnessToolsService: HarnessToolsService,
    private turnProgressPublisher: TurnProgressPublisher,
    private modelProvider: ChatProvider,
    private turnEnding: TurnEndingService,
    // Null where nothing can open a note, which is every test that exercises the
    // guards rather than the workspace.
    private noteOpener: NoteOpener | null = null,
    // Built per turn because it takes the turn's cancellation, so a parked
    // choice settles on a cancel rather than parking the loop forever (NFR2).
    // The set it records into comes from the turn, so what the user chose dies
    // with the write they consented to (FR5).
    private buildNoteChoice: (
      cancellationController: TurnCancellationController,
      notesChosenByUser: NotesChosenByUserRepository,
    ) => NoteChoiceService = (_cancellationController, notesChosenByUser) =>
      NoteChoiceService.unasked(notesChosenByUser),
    private buildUserQuestion: (
      cancellationController: TurnCancellationController,
    ) => UserQuestionService = () => UserQuestionService.unanswered(),
    // Session-scoped like the history it indexes into, so a turn records into
    // the store the panel reads.
    private transcriptRepository: TranscriptRepository,
    // Read per turn rather than snapshotted, so an edit in settings reaches the
    // next turn of a session already open.
    private readMaxIterationsFn: () => number | undefined = () => undefined,
    // Milliseconds from an arbitrary origin, handed to each turn's ModelService.
    private nowMsFn: () => number = () => performance.now(),
    // Read once per turn, and only with search on. Null dates no note.
    private dailyNoteFormatReader: DailyNoteFormatReader | null = null,
  ) {}

  // Session-scoped, so a note found in one turn can still be opened in the
  // next. A path that has gone stale fails loudly on the read, which is a
  // better answer than refusing one the user watched the model find.
  private readonly pathsReturnedByVault = new PathsReturnedByVaultRepository()

  // Session-scoped for the same reason: the body a turn read is still in the
  // chat history, so refusing the next turn for not having checked would refuse
  // what the conversation can see.
  private readonly skillsRead = new SkillsReadRepository()

  // Opened on the utterance EditEngine has already recorded, so a turn that
  // cannot open still leaves the history holding what was said to it.
  async build(): Promise<Attempt<ConversationTurnRunner>> {
    const resolution = await this.targetNoteResolver.resolve()
    // The one caller that tells the three states apart: a path no editor could
    // ever show refuses the turn so the message reaches the user, where an
    // unbound session opens one that searches and answers without writing. A
    // note with no editor is neither: it resolves and writes through the vault.
    if (resolution.hasFailed()) return Outcomes.failure('apply', resolution.reason)
    const skills = await this.skillRepository.listSkills()
    const dailyNoteFormat = await this.readDailyNoteFormat()
    const currentTurnRepository = new CurrentTurnRepository(
      resolution.noteOrNull(),
      skills,
      new NotesOpenedCounter(),
      this.pathsReturnedByVault,
      this.skillsRead,
      this.sessionRepository.currentTurnNumber(),
      resolution.instructions(),
      dailyNoteFormat,
    )
    const cancellationController = new TurnCancellationController()
    const askers = this.askersFor(cancellationController, currentTurnRepository.notesChosenByUser)
    const toolDispatcher = this.dispatcherFor(currentTurnRepository, cancellationController, askers)
    return Outcomes.success(
      this.buildTurn(currentTurnRepository, toolDispatcher, cancellationController),
    )
  }

  // A vault with search off is offered neither tool that dates a note, so it reads no file.
  private async readDailyNoteFormat(): Promise<DailyNoteFormat | null> {
    if (this.dailyNoteFormatReader === null || !this.harnessToolsService.hasSearchEnabled())
      return null
    return this.dailyNoteFormatReader.read()
  }

  private buildTurn(
    repository: CurrentTurnRepository,
    toolDispatcher: ToolDispatcher,
    cancellationController: TurnCancellationController,
  ): ConversationTurnRunner {
    return new ConversationTurnRunner(
      repository,
      cancellationController,
      new ModelService(
        this.sessionRepository,
        repository,
        cancellationController,
        this.modelProvider,
        this.harnessToolsService,
        this.transcriptRepository,
        this.targetNoteWriter,
        this.turnProgressPublisher,
        this.nowMsFn,
      ),
      new ToolCallExecutor(
        this.sessionRepository,
        repository,
        toolDispatcher,
        this.turnProgressPublisher,
      ),
      this.turnEnding,
      this.turnProgressPublisher,
      this.transcriptRepository,
      this.readMaxIterationsFn(),
    )
  }

  private askersFor(
    turnCancellation: TurnCancellationController,
    notesChosenByUser: NotesChosenByUserRepository,
  ): TurnAskersService {
    return {
      noteChoiceService: this.buildNoteChoice(turnCancellation, notesChosenByUser),
      userQuestionService: this.buildUserQuestion(turnCancellation),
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
