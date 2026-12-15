import {
  EditEngine,
  TurnEndingService,
  ModelCaller,
  TargetNoteResolver,
  TurnProgressPublisher,
  TurnRunnerFactory,
  TurnOpener,
  ToolDispatcherFactory,
  SessionRepository,
  NoteChoiceService,
  NoteOpener,
  NotesChosenByUserRepository,
  TurnCancellationController,
  UserQuestionService,
} from '../engine'
import { DailyNoteFormatReader } from '../search'
import { TranscriptRepository } from '../session'
import { ChatProvider } from '../model'
import { OpenedNoteWait } from '../commands'
import { HarnessToolsFactory } from './harness-tools-factory'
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

// The two a session's engine records into. A recorded step indexes into the
// history, so the conversation and the transcript travel together.
export interface SessionRepositories {
  sessions: SessionRepository
  transcript: TranscriptRepository
}

// Assembles one session's engine. Every collaborator is explicit, and this is
// the only place that knows how they fit together.
export class EngineFactory {
  private harnessTools: HarnessToolsFactory

  constructor(
    private scope: PluginScope,
    // The instant a turn treats as now. The eval suite pins it per case; the plugin keeps the system clock.
    nowFn: () => Date = () => new Date(),
  ) {
    this.harnessTools = new HarnessToolsFactory(scope, nowFn)
  }

  // The repositories come from the caller rather than from here, because the
  // panel reads them and nothing built inside this factory can be read back.
  build(
    modelProvider: ChatProvider,
    progress: TurnProgressPublisher,
    askers: EngineAskers,
    repositories: SessionRepositories,
  ): EditEngine {
    const turnFactory = this.buildTurnFactory(modelProvider, progress, askers, repositories)
    return new EditEngine(repositories.sessions, turnFactory, progress)
  }

  // eslint-disable-next-line max-lines-per-function -- One argument per part TurnRunnerFactory takes, which E3 keeps wide
  private buildTurnFactory(
    modelProvider: ChatProvider,
    progress: TurnProgressPublisher,
    askers: EngineAskers,
    { sessions, transcript }: SessionRepositories,
  ): TurnRunnerFactory {
    const targetNote = new TargetNoteResolver(
      sessions,
      this.harnessTools.buildNoteLocator(),
      this.scope.agentsMdRepository(),
      progress,
    )
    const harnessToolsService = this.harnessTools.buildHarnessTools()
    const targetNoteWriter = this.harnessTools.buildTargetNoteWriter()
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
}
