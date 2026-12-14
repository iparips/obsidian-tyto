import { ProgressLine } from '../../../models/panel-state'
import { LoadedSkills } from '../loaded-skills'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { TranscriptSource } from '../../models/transcript-source'
import { TranscriptTurn } from '../../models/transcript-turn'
import { RepeatedCalls } from './repeated-calls'
import { TranscriptEntryLines } from '../transcript-entry-lines'
import { TranscriptEarlierTurns } from './transcript-earlier-turns'
import { TranscriptTurnStep } from './transcript-turn-step'
import { TurnStepHistoryReader } from './turn-step-history-reader'

// One conversation turn: the utterance, the harness work before the first model
// call, the turn steps it spent, and whatever the panel showed beside them.
export class TranscriptTurnSection {
  private readonly history: TurnStepHistoryReader

  constructor(
    private source: TranscriptSource,
    private progressLines: readonly ProgressLine[],
    private skills: LoadedSkills,
  ) {
    this.history = new TurnStepHistoryReader(source)
  }

  build(turn: TranscriptTurn): string[] {
    const steps = this.source.record.stepsOfTurn(turn.index)
    // Built per turn rather than per document, since the window a repeat is
    // judged in is the turn.
    const repeats = RepeatedCalls.of(
      steps.map((step, index) => this.history.getCallsOf(step, steps[index + 1])),
    )
    const turnStep = new TranscriptTurnStep(this.skills, repeats)
    return [
      `## Conversation turn ${turn.index + 1}`,
      '',
      `Utterance: ${turn.utterance}`,
      ...TranscriptEntryLines.transcription(turn.transcriptionMs()),
      '',
      ...TranscriptEarlierTurns.build(turn.index, steps[0]),
      ...this.setup(turn.index, steps),
      ...steps.flatMap((step, index) => [...this.step(step, steps[index + 1], turnStep), '']),
      ...turn.entriesBesideSteps().flatMap((entry) => [...TranscriptEntryLines.of(entry), '']),
    ]
  }

  // TurnRunnerFactory resolves the note and collects its AGENTS.md chain before
  // the loop starts, so what it narrates belongs ahead of the first step rather
  // than inside a step no model call produced.
  // Bounded at both ends. A turn that spent no steps has no first step to slice
  // to, so an unbounded start would reprint every line the session ever had.
  private setup(turn: number, steps: readonly RecordedTurnStep[]): string[] {
    const before = this.progressLines.slice(
      this.previousTurnEndedAt(turn),
      steps[0]?.ranges.progressLines.first ?? this.progressLines.length,
    )
    if (before.length === 0) return []
    return ['### Setup', '', ...before.map(TranscriptEntryLines.line), '']
  }

  // The line after the last one any earlier turn claimed. A step that published
  // nothing carries an empty range, so the search skips it rather than slicing
  // from a last that sits below its first.
  private previousTurnEndedAt(turn: number): number {
    const earlier = this.source.record.steps.filter(
      (step) => step.position.turn < turn && !step.ranges.progressLines.isEmpty(),
    )
    const last = earlier.at(-1)
    return last ? last.ranges.progressLines.last + 1 : 0
  }

  private step(
    step: RecordedTurnStep,
    next: RecordedTurnStep | undefined,
    turnStep: TranscriptTurnStep,
  ): string[] {
    const ending = next ? null : this.source.record.endingOfTurn(step.position.turn)
    return turnStep.build(
      step,
      this.history.getHistoryOf(step, next, ending),
      this.progressLinesOf(step),
      ending,
    )
  }

  private progressLinesOf(step: RecordedTurnStep): ProgressLine[] {
    if (step.ranges.progressLines.isEmpty()) return []
    return this.progressLines.slice(
      step.ranges.progressLines.first,
      step.ranges.progressLines.last + 1,
    )
  }
}
