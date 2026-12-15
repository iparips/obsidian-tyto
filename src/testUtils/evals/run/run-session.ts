import { TFile } from 'obsidian'
import { EngineFactory, PluginScope } from '../../../wiring'
import { EditEngine, SessionRepository } from '../../../engine'
import { ChatProvider } from '../../../model'
import { TytoSettings } from '../../../settings'
import { TranscriptRepository, TranscriptSourceBuilder, Transcript } from '../../../session'
import { EvalCase } from '../case/eval-case'
import { SuiteRun } from '../suite-run/suite-run'
import { EvalSettings } from './eval-settings'
import { FakeApp } from './fake-app'
import { PanelRecorder } from './panel-recorder'
import { RunRecord, TurnRecord } from './run-record'
import { ScriptedAnswerer } from './scripted-answerer'
import { TrajectoryReader } from './trajectory-reader'
import { RunTimeLimit } from './run-time-limit'

// What one turn appended, and whether it ran past its limit.
export interface DrivenTurn {
  turn: TurnRecord
  timedOut: boolean
}

// The one session a run's utterances share: the shipped engine over a FakeApp,
// and the panel and transcript recorders listening to it.
export class RunSession {
  private readonly notesBefore: ReadonlyMap<string, string>
  private readonly sessions: SessionRepository
  private readonly transcript = new TranscriptRepository()
  private readonly panel: PanelRecorder
  private readonly answerer: ScriptedAnswerer
  private readonly engine: EditEngine
  private readonly sourceBuilder: TranscriptSourceBuilder

  constructor(
    private readonly app: FakeApp,
    evalCase: EvalCase,
    provider: ChatProvider,
    suiteRun: SuiteRun,
  ) {
    this.notesBefore = RunSession.getNotesAsShown(app, evalCase)
    const settings = EvalSettings.build(evalCase, suiteRun.model, suiteRun.reasoningEffort)
    const target = evalCase.target === null ? null : app.vault.getFileByPath(evalCase.target)
    this.sessions = new SessionRepository(target)
    this.panel = new PanelRecorder(evalCase.utterances[0], evalCase.target, this.transcript)
    this.answerer = new ScriptedAnswerer(evalCase.answers, evalCase.openMode, this.panel)
    this.engine = this.buildEngine(provider, settings, target, () => evalCase.today)
    this.sourceBuilder = new TranscriptSourceBuilder(
      settings,
      RunSession.describePluginRow(suiteRun),
      this.sessions,
      this.transcript,
    )
  }

  // Opens the next turn on the panel, as the constructor opens the first.
  recordUtterance(utterance: string): void {
    this.panel.recordUtterance(utterance)
  }

  // A turn's record is what it appended to the session, the transcript and the panel.
  async driveTurn(utterance: string, limitMs: number): Promise<DrivenTurn> {
    const messagesBefore = this.sessions.chatHistory().length
    const stepsBefore = this.transcript.recordedSteps().length
    const answersBefore = this.panel.getAnswers().length
    const limit = new RunTimeLimit(limitMs, () => this.engine.cancelTurn())
    const result = await this.engine.processUtterance(utterance)
    limit.clear()
    this.panel.recordResult(result)
    const turn = {
      calls: TrajectoryReader.read(this.sessions.chatHistory().slice(messagesBefore)),
      turnSteps: this.transcript.recordedSteps().length - stepsBefore,
      result,
      answers: this.panel.getAnswers().slice(answersBefore),
    }
    return { turn, timedOut: limit.hasPassed() }
  }

  buildRecord(turns: readonly TurnRecord[], timedOut: boolean): RunRecord {
    return {
      calls: turns.flatMap((turn) => turn.calls),
      turnSteps: this.transcript.recordedSteps().length,
      result: turns[turns.length - 1].result,
      turns,
      notesBefore: this.notesBefore,
      notesAfter: this.app.getNotes(),
      createdByCommands: this.app.getNotesCreatedByCommands(),
      unscriptedAsks: this.answerer.getUnscriptedAsks(),
      answers: this.panel.getAnswers(),
      transcript: Transcript.build(this.sourceBuilder.build(this.panel.getItems())),
      timedOut,
      providerCalls: this.transcript
        .recordedSteps()
        .flatMap((step) => (step.response.providerCall ? [step.response.providerCall] : [])),
    }
  }

  // EngineFactory over the app, as the plugin wires it, with the recorders as its listeners.
  private buildEngine(
    provider: ChatProvider,
    settings: TytoSettings,
    target: TFile | null,
    nowFn: () => Date,
  ): EditEngine {
    const engine = new EngineFactory(
      new PluginScope(this.app.asApp(), () => settings),
      nowFn,
    ).build(
      provider,
      target,
      this.panel.buildPublisher(),
      this.answerer.buildAskers(),
      this.transcript,
      this.sessions,
    )
    RunSession.followOpens(this.app, engine)
    return engine
  }

  // The transcript's Plugin row: the version, eval and the commit.
  private static describePluginRow(suiteRun: SuiteRun): string {
    return `${suiteRun.pluginVersion}, eval at ${suiteRun.commit}`
  }

  // As SessionController retargets the active engine: markdown only, anything
  // else unbinds.
  private static followOpens(app: FakeApp, engine: EditEngine): void {
    app.workspace.on('file-open', (file: TFile | null) =>
      engine.followActiveNote(file?.path.endsWith('.md') ? file.path : null),
    )
  }

  // What the user sees before the turn: the target as its editor shows it,
  // since unsaved editor text is saved with the turn's own edits.
  private static getNotesAsShown(app: FakeApp, evalCase: EvalCase): ReadonlyMap<string, string> {
    const notes = new Map(app.getNotes())
    if (evalCase.target !== null && evalCase.editorText !== null)
      notes.set(evalCase.target, evalCase.editorText)
    return notes
  }
}
