import { TFile } from 'obsidian'
import { EditEngine } from '../engine/edit-engine'
import { ToolNoteOpening } from '../session/tool-note-opening'
import { TurnEndingService } from '../engine/turn-ending-service'
import { NoteEditor } from '../engine/note-editing/note-editor'
import { TargetNoteWriter } from '../engine/note-editing/target-note-writer'
import { HarnessToolsService } from '../engine/tools/harness-tools-service'
import { TargetNoteResolver } from '../engine/note-binding/target-note-resolver'
import { TurnProgressPublisher } from '../engine/turn-progress-publisher'
import { TurnRunnerFactory } from '../engine/turn/turn-runner-factory'
import { DailyNoteFormatReader } from '../search/daily-notes/daily-note-format-reader'
import { DailyNoteFinder } from '../search/daily-notes/daily-note-finder'
import { WorkspaceNoteLocator } from '../engine/note-binding/workspace-note-locator'
import { SessionRepository } from '../session/session-repository'
import { TranscriptRepository } from '../session/transcript/transcript-repository'
import { ChatProvider } from '../model/providers/types'
import { AllowList } from '../commands/allow-list'
import { ObsidianCommandCatalogue } from '../commands/obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../commands/obsidian-command-registry'
import { ObsidianCommandRunner } from '../commands/obsidian-command-runner'
import { OpenedNoteWait } from '../commands/opened-note-wait'
import { NoteGlob } from '../search/note-glob'
import { NoteGrep } from '../search/note-grep'
import { TagReader } from '../search/tag-reader'
import { SearchToolsService } from '../engine/tools/search-tools-service'
import { DateToolService } from '../engine/tools/date-tool-service'
import { NoteReader } from '../search/note-reader'
import { NoteChoiceService } from '../engine/waiting/note-choice-service'
import { NoteOpener } from '../engine/note-binding/note-opener'
import { NotesChosenByUserRepository } from '../engine/turn/notes-chosen-by-user-repository'
import { TurnCancellationController } from '../engine/turn/turn-cancellation-controller'
import { UserQuestionService } from '../engine/waiting/user-question-service'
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
    // One window shared by every path that opens a note and by the engine that
    // reads the event, or the engine cannot tell a command's open from the
    // user's.
    const toolNoteOpening = new ToolNoteOpening()
    const harnessToolsService = this.buildHarnessTools(toolNoteOpening)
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
        toolNoteOpening,
      ),
      progress,
      toolNoteOpening,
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
    toolNoteOpening: ToolNoteOpening,
  ): TurnRunnerFactory {
    const targetNoteWriter = this.buildTargetNoteWriter()
    return new TurnRunnerFactory(
      sessions,
      targetNote,
      this.scope.skillRepository(),
      targetNoteWriter,
      harnessToolsService,
      progress,
      modelProvider,
      new TurnEndingService(sessions, targetNoteWriter),
      new NoteOpener(
        this.scope.app,
        new OpenedNoteWait(this.scope.app, undefined, toolNoteOpening),
      ),
      askers.noteChoiceService ??
        ((_cancellationController, notesChosenByUser) =>
          NoteChoiceService.unasked(notesChosenByUser)),
      askers.userQuestionService ?? (() => UserQuestionService.unanswered()),
      transcript,
      () => this.scope.settings.maxTurnSteps,
      undefined,
      new DailyNoteFormatReader(this.scope.app.vault),
    )
  }

  private buildHarnessTools(toolNoteOpening: ToolNoteOpening): HarnessToolsService {
    const registry = new ObsidianCommandRegistry(this.scope.app)
    const catalogue = new ObsidianCommandCatalogue(
      registry,
      new AllowList(this.scope.settings.commandAllowList),
    )
    return new HarnessToolsService(
      new ObsidianCommandRunner(
        this.scope.app,
        catalogue,
        new OpenedNoteWait(this.scope.app, undefined, toolNoteOpening),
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
