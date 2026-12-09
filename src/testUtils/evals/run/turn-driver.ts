import { TFile } from 'obsidian'
import { EngineFactory } from '../../../wiring/engine-factory'
import { PluginScope } from '../../../wiring/plugin-scope'
import { EditEngine } from '../../../engine/edit-engine'
import { ChatProvider } from '../../../model/providers/types'
import { SessionRepository } from '../../../session/session-repository'
import { TranscriptRepository } from '../../../session/transcript/transcript-repository'
import { TranscriptSourceBuilder } from '../../../session/transcript/transcript-source-builder'
import { Transcript } from '../../../session/transcript/transcript'
import { EvalCase } from '../case/eval-case'
import { EvalSettings } from './eval-settings'
import { FakeApp } from './fake-app'
import { PanelRecorder } from './panel-recorder'
import { RunRecord } from './run-record'
import { SampleVault } from '../vault/sample-vault'
import { ScriptedAnswerer } from './scripted-answerer'
import { TrajectoryReader } from './trajectory-reader'
import { RunTimeLimit } from './run-time-limit'
import { EVAL_MODEL, EVAL_REASONING_EFFORT, RUN_TIMEOUT_MS } from '../eval-config'

// One run of a case against a fresh copy of the vault, through the shipped
// wiring: EngineFactory over a FakeApp, with only the user scripted.
export class TurnDriver {
  constructor(
    private sampleVault: SampleVault,
    private provider: ChatProvider,
    // The transcript's Plugin row: the version, eval and the commit.
    private transcriptVersion: string,
    private runTimeoutMs: number = RUN_TIMEOUT_MS,
    private model: string = EVAL_MODEL,
    private reasoningEffort: string = EVAL_REASONING_EFFORT,
  ) {}

  async drive(evalCase: EvalCase): Promise<RunRecord> {
    const nowFn = () => evalCase.today
    const app = FakeApp.forCase(
      this.sampleVault.getNotesFor(evalCase),
      evalCase,
      nowFn,
      this.sampleVault.getDailyNotesSettings(),
      this.sampleVault.getConfigFiles(),
    )
    const notesBefore = TurnDriver.getNotesAsShown(app, evalCase)
    const run = this.buildRun(app, evalCase, nowFn)
    const limit = new RunTimeLimit(this.runTimeoutMs, () => run.engine.cancelTurn())
    const result = await run.engine.processUtterance(evalCase.utterance)
    limit.clear()
    run.panel.recordResult(result)
    await app.saveOpenEditors()
    return {
      calls: TrajectoryReader.read(run.sessions.chatHistory()),
      turnSteps: run.transcript.recordedSteps().length,
      result,
      notesBefore,
      notesAfter: app.getNotes(),
      createdByCommands: app.getNotesCreatedByCommands(),
      unscriptedAsks: run.answerer.getUnscriptedAsks(),
      answers: run.panel.getAnswers(),
      transcript: Transcript.build(run.sourceBuilder.build(run.panel.getItems())),
      timedOut: limit.hasPassed(),
      providerCalls: run.transcript
        .recordedSteps()
        .flatMap((step) => (step.providerCall ? [step.providerCall] : [])),
    }
  }

  private buildRun(app: FakeApp, evalCase: EvalCase, nowFn: () => Date) {
    const settings = EvalSettings.build(evalCase, this.model, this.reasoningEffort)
    const target = evalCase.target === null ? null : app.vault.getFileByPath(evalCase.target)
    const sessions = new SessionRepository(target)
    const transcript = new TranscriptRepository()
    const panel = new PanelRecorder(evalCase.utterance, evalCase.target, transcript)
    const answerer = new ScriptedAnswerer(evalCase.answers, evalCase.openMode, panel)
    const engine = new EngineFactory(new PluginScope(app.asApp(), () => settings), nowFn).build(
      this.provider,
      target,
      panel.buildPublisher(),
      answerer.buildAskers(),
      transcript,
      sessions,
    )
    TurnDriver.followOpens(app, engine)
    const sourceBuilder = new TranscriptSourceBuilder(
      settings,
      this.transcriptVersion,
      sessions,
      transcript,
    )
    return { engine, sessions, transcript, panel, answerer, sourceBuilder }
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
