import { TFile } from 'obsidian'
import { EngineFactory } from '../../../wiring/engine-factory'
import { PluginScope } from '../../../wiring/plugin-scope'
import { EditEngine } from '../../../engine/edit-engine'
import { ChatProvider } from '../../../model/providers/types'
import { SessionRepository } from '../../../engine/session-repository'
import { TranscriptRepository } from '../../../session/transcript/transcript-repository'
import { TranscriptSourceBuilder } from '../../../session/transcript/transcript-source-builder'
import { Transcript } from '../../../session/transcript/transcript'
import { EvalCase } from '../case/eval-case'
import { EvalSettings } from './eval-settings'
import { FakeApp } from './fake-app'
import { PanelRecorder } from './panel-recorder'
import { RunRecord, TurnRecord } from './run-record'
import { SampleVault } from '../vault/sample-vault'
import { ScriptedAnswerer } from './scripted-answerer'
import { TrajectoryReader } from './trajectory-reader'
import { RunTimeLimit } from './run-time-limit'
import { TurnEndingKind } from '../../../model/history/turn-ending-kind'
import { EVAL_MODEL, EVAL_REASONING_EFFORT, RUN_TIMEOUT_MS } from '../eval-config'

type Run = ReturnType<TurnDriver['buildRun']>

// One run of a case against a fresh copy of the vault, through the shipped
// wiring: EngineFactory over a FakeApp, with only the user scripted. Each
// utterance is a turn in the same session.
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
    const { turns, timedOut } = await this.driveTurns(run, evalCase.utterances)
    await app.saveOpenEditors()
    return {
      calls: turns.flatMap((turn) => turn.calls),
      turnSteps: run.transcript.recordedSteps().length,
      result: turns[turns.length - 1].result,
      turns,
      notesBefore,
      notesAfter: app.getNotes(),
      createdByCommands: app.getNotesCreatedByCommands(),
      unscriptedAsks: run.answerer.getUnscriptedAsks(),
      answers: run.panel.getAnswers(),
      transcript: Transcript.build(run.sourceBuilder.build(run.panel.getItems())),
      timedOut,
      providerCalls: run.transcript
        .recordedSteps()
        .flatMap((step) => (step.response.providerCall ? [step.response.providerCall] : [])),
    }
  }

  // Stops after a turn that failed or timed out: a later utterance would run on a broken session.
  private async driveTurns(
    run: Run,
    utterances: readonly string[],
  ): Promise<{ turns: TurnRecord[]; timedOut: boolean }> {
    const turns: TurnRecord[] = []
    for (const [at, utterance] of utterances.entries()) {
      if (at > 0) run.panel.recordUtterance(utterance)
      const { turn, timedOut } = await this.driveTurn(run, utterance)
      turns.push(turn)
      if (timedOut || turn.result.kind === TurnEndingKind.Failed) return { turns, timedOut }
    }
    return { turns, timedOut: false }
  }

  // A turn's record is what it appended to the session, the transcript and the panel.
  private async driveTurn(
    run: Run,
    utterance: string,
  ): Promise<{ turn: TurnRecord; timedOut: boolean }> {
    const messagesBefore = run.sessions.chatHistory().length
    const stepsBefore = run.transcript.recordedSteps().length
    const answersBefore = run.panel.getAnswers().length
    const limit = new RunTimeLimit(this.runTimeoutMs, () => run.engine.cancelTurn())
    const result = await run.engine.processUtterance(utterance)
    limit.clear()
    run.panel.recordResult(result)
    const turn = {
      calls: TrajectoryReader.read(run.sessions.chatHistory().slice(messagesBefore)),
      turnSteps: run.transcript.recordedSteps().length - stepsBefore,
      result,
      answers: run.panel.getAnswers().slice(answersBefore),
    }
    return { turn, timedOut: limit.hasPassed() }
  }

  private buildRun(app: FakeApp, evalCase: EvalCase, nowFn: () => Date) {
    const settings = EvalSettings.build(evalCase, this.model, this.reasoningEffort)
    const target = evalCase.target === null ? null : app.vault.getFileByPath(evalCase.target)
    const sessions = new SessionRepository(target)
    const transcript = new TranscriptRepository()
    const panel = new PanelRecorder(evalCase.utterances[0], evalCase.target, transcript)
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
