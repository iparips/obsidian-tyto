import { Notice } from 'obsidian'
import { AgentsMdChain, InstructionReport } from '../agents'
import { SessionListeners } from './session-listeners'
import { TurnProgressPublisher, ProgressLine } from '../engine'
import { TranscriptRepository } from './transcript/transcript-repository'

// Where each thing a turn narrates lands. A skill and a resolved chain join the
// numbered steps rather than sitting beside them, so the list reads in the order
// the turn actually ran. A drop also reaches a Notice.
export class SessionProgress implements TurnProgressPublisher {
  // A command that retargets resolves the chain again, so the last report is
  // held to keep an unchanged chain from printing twice.
  private lastReported: InstructionReport | null = null

  // Every progress line passes through publishProgressLine, which is what
  // advances the open turn step's range, so the engine's publish path is
  // untouched.
  constructor(
    private session: SessionListeners,
    private transcriptRepository: TranscriptRepository = new TranscriptRepository(),
  ) {}

  publishModelAnswer(text: string, sources: string[]): void {
    this.session.answers.publish({ text, sources })
  }

  // One channel, read twice: the next turn follows every move, and the panel
  // relabels the running turn off the same subscription for a turn move.
  publishSessionRetargeted(path: string | null): void {
    this.session.retargets.publish({ path, movesTurn: false })
  }

  publishInstructionsResolved(chain: AgentsMdChain): void {
    this.reportInstructions(chain)
  }

  // Published as a step rather than a line beside the list: loading a skill
  // is one of the things the turn did, and its place in the order is what
  // says whether it happened before the edit.
  publishSkillLoaded(name: string): void {
    this.publishStep(ProgressLine.skillLoaded(name))
  }

  publishTurnRetargeted(path: string | null): void {
    this.session.retargets.publish({ path, movesTurn: true })
  }

  publishRunningLow(text: string): void {
    this.session.warnings.publish(text)
  }

  publishProgressLine(step: ProgressLine): void {
    this.publishStep(step)
  }

  publishSpend(used: number, budget: number): void {
    this.session.spends.publish({ used, budget })
  }

  publishModelCallStarted(): void {
    this.session.modelCalls.publish({ inFlight: true, durationMs: null })
  }

  publishModelCallEnded(durationMs: number): void {
    this.session.modelCalls.publish({ inFlight: false, durationMs })
  }

  private publishStep(step: ProgressLine): void {
    this.transcriptRepository.progressLinePublished()
    this.session.steps.publish({
      label: step.label,
      detail: step.detail,
      refused: step.refused,
      note: step.note,
      wroteDirect: step.wroteDirect,
    })
  }

  // The two channels a drop reaches the user through: the panel entry, and one
  // Notice per resolved chain (FR10, FR14-16).
  private reportInstructions(chain: AgentsMdChain): void {
    const report = InstructionReport.of(chain)
    if (report.isEmpty() || report.sameAs(this.lastReported)) return
    this.publishStep(ProgressLine.instructionsApplied(report.stepText()))
    this.lastReported = report
    if (!chain.hasDrops()) return
    new Notice(report.noticeText())
  }
}
