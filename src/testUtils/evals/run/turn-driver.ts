import { ChatProvider, TurnEndingKind } from '../../../model'
import { EvalCase } from '../case/eval-case'
import { SuiteRun } from '../suite-run/suite-run'
import { FakeApp } from './fake-app'
import { RunRecord, TurnRecord } from './run-record'
import { RunSession } from './run-session'
import { SampleVault } from '../vault/sample-vault'
import { RUN_TIMEOUT_MS } from '../eval-config'

// One run of a case against a fresh copy of the vault, through the shipped
// wiring: EngineFactory over a FakeApp, with only the user scripted. Each
// utterance is a turn in the same session.
export class TurnDriver {
  constructor(
    private sampleVault: SampleVault,
    private provider: ChatProvider,
    private suiteRun: SuiteRun,
    private runTimeoutMs: number = RUN_TIMEOUT_MS,
  ) {}

  async drive(evalCase: EvalCase): Promise<RunRecord> {
    const app = FakeApp.forCase(
      this.sampleVault.getNotesFor(evalCase),
      evalCase,
      () => evalCase.today,
      this.sampleVault.getDailyNotesSettings(),
      this.sampleVault.getConfigFiles(),
    )
    const session = new RunSession(app, evalCase, this.provider, this.suiteRun)
    const { turns, timedOut } = await this.driveTurns(session, evalCase.utterances)
    await app.saveOpenEditors()
    return session.buildRecord(turns, timedOut)
  }

  // Stops after a turn that failed or timed out: a later utterance would run on a broken session.
  private async driveTurns(
    session: RunSession,
    utterances: readonly string[],
  ): Promise<{ turns: TurnRecord[]; timedOut: boolean }> {
    const turns: TurnRecord[] = []
    /* eslint-disable no-restricted-syntax, max-depth -- Utterances run in order in one session; forEach would overlap them */
    for (const [at, utterance] of utterances.entries()) {
      if (at > 0) session.recordUtterance(utterance)
      const { turn, timedOut } = await session.driveTurn(utterance, this.runTimeoutMs)
      turns.push(turn)
      if (timedOut || turn.result.kind === TurnEndingKind.Failed) return { turns, timedOut }
    }
    /* eslint-enable no-restricted-syntax, max-depth -- end of the loop */
    return { turns, timedOut: false }
  }
}
