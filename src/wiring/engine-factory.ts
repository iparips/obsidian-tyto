import { TFile } from 'obsidian'
import {
  EditEngine,
  TurnEndingService,
  NoteEditor,
  TargetNoteWriter,
  HarnessToolsService,
  ModelCaller,
  TargetNoteResolver,
  TurnProgressPublisher,
  TurnRunnerFactory,
  TurnOpener,
  ToolDispatcherFactory,
  WorkspaceNoteLocator,
  SessionRepository,
  SearchToolsService,
  DateToolService,
  NoteChoiceService,
  NoteOpener,
  NotesChosenByUserRepository,
  TurnCancellationController,
  UserQuestionService,
} from '../engine'
import {
  DailyNoteFormatReader,
  DailyNoteFinder,
  NoteGlob,
  NoteGrep,
  TagReader,
  NoteReader,
} from '../search'
import { TranscriptRepository } from '../session'
import { ChatProvider } from '../model'
import {
  AllowList,
  ObsidianCommandCatalogue,
  ObsidianCommandRegistry,
  ObsidianCommandRunner,
  OpenedNoteWait,
} from '../commands'
import { PluginScope } from './plugin-scope'

// How a session builds what a turn parks on. Both take the turn's cancellation,
// so a parked question settles on a cancel rather than parking the loop.
export interface EngineAskers {
  noteChoiceService?: (
    cancellationController: TurnCancellationController,
    notesChosenByUser: NotesChosenByUserRepository,
  ) => NoteChoiceService
  userQuestionService?: (cancellationController: TurnCancellationController) => UserQuestionService
}

// Assembles one session's engine. Every collaborator is explicit, and this is
// the only place that knows how they fit together.
export class EngineFactory {
  constructor(
    private scope: PluginScope,
    // The instant a turn treats as now. The eval suite pins it per case; the plugin keeps the system clock.
    private nowFn: () => Date = () => new Date(),
  ) {}

  build(
    modelProvider: ChatProvider,
    file: TFile | null,
    progress: TurnProgressPublisher,
    askers: EngineAskers = {},
    // Both built by SessionPanelPropsBuilder rather than here, because the panel reads
    // them and nothing built inside this factory can be read back. A recorded
    // step indexes into the history, so the two travel together.
    transcript: TranscriptRepository = new TranscriptRepository(),
    sessions: SessionRepository = new SessionRepository(file),
  ): EditEngine {
    const targetNote = new TargetNoteResolver(
      sessions,
      this.buildNoteLocator(),
      this.scope.agentsMdRepository(),
      progress,
    )
    const harnessToolsService = this.buildHarnessTools()
    return new EditEngine(
      sessions,
      this.buildTurnFactory(
        sessions,
        targetNote,
        harnessToolsService,
        progress,
        askers,
        modelProvider,
        transcript,
      ),
      progress,
    )
  }

  // Holds only the app and reads the workspace on each call, so a second one
  // answers the same as the first.
  private buildNoteLocator(): WorkspaceNoteLocator {
    return new WorkspaceNoteLocator(this.scope.app)
  }

  // Stateless, like the locator it holds: it reads the workspace and the vault
  // on each call rather than remembering either.
  private buildTargetNoteWriter(): TargetNoteWriter {
    return new TargetNoteWriter(
      new NoteEditor(),
      this.buildNoteLocator(),
      this.scope.app.vault,
      this.scope.app.workspace,
    )
  }

  private buildTurnFactory(
    sessions: SessionRepository,
    targetNote: TargetNoteResolver,
    harnessToolsService: HarnessToolsService,
    progress: TurnProgressPublisher,
    askers: EngineAskers,
    modelProvider: ChatProvider,
    transcript: TranscriptRepository,
  ): TurnRunnerFactory {
    const targetNoteWriter = this.buildTargetNoteWriter()
    const skills = this.scope.skillRepository()
    return new TurnRunnerFactory(
      sessions,
      new TurnOpener(
        targetNote,
        skills,
        new DailyNoteFormatReader(this.scope.app.vault),
        harnessToolsService.hasSearchEnabled(),
      ),
      new ToolDispatcherFactory(
        sessions,
        targetNote,
        skills,
        targetNoteWriter,
        harnessToolsService,
        progress,
        new NoteOpener(this.scope.app, new OpenedNoteWait(this.scope.app)),
      ),
      targetNoteWriter,
      harnessToolsService,
      progress,
      new ModelCaller(modelProvider, progress, transcript),
      new TurnEndingService(sessions, targetNoteWriter),
      askers.noteChoiceService ??
        ((_cancellationController, notesChosenByUser) =>
          NoteChoiceService.unasked(notesChosenByUser)),
      askers.userQuestionService ?? (() => UserQuestionService.unanswered()),
      transcript,
      () => this.scope.settings.maxTurnSteps,
    )
  }

  private buildHarnessTools(): HarnessToolsService {
    const registry = new ObsidianCommandRegistry(this.scope.app)
    const catalogue = new ObsidianCommandCatalogue(
      registry,
      new AllowList(this.scope.settings.commandAllowList),
    )
    return new HarnessToolsService(
      new ObsidianCommandRunner(
        this.scope.app,
        catalogue,
        new OpenedNoteWait(this.scope.app),
        registry,
      ),
      new NoteReader(this.scope.app.vault),
      catalogue,
      this.scope.settings.searchEnabled,
      new SearchToolsService(
        new NoteGlob(this.scope.app.vault),
        new NoteGrep(this.scope.app.vault),
        new TagReader(this.scope.app.vault, this.scope.app.metadataCache),
        () => this.scope.settings.skillsPath,
        this.nowFn,
      ),
      new DateToolService(this.nowFn, new DailyNoteFinder(this.scope.app.vault)),
      this.buildTargetNoteWriter(),
      // Both modes ask about several candidates now, so both need the tool that
      // asks. The parameter stays because ToolCatalogue carries the search gate
      // through it (NFR4).
      true,
    )
  }
}
