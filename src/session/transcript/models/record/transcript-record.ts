import { RecordedEnding } from './recorded-ending'
import { RecordedTurnStep } from './recorded-turn-step'
import { TranscriptPart } from './transcript-part'

// What TranscriptRepository recorded of the session's turns: each step, each
// ending, and every version of every part the steps cite.
export class TranscriptRecord {
  constructor(
    readonly steps: readonly RecordedTurnStep[],
    readonly endings: readonly RecordedEnding[],
    readonly parts: readonly TranscriptPart[],
  ) {}

  stepsOfTurn(turn: number): readonly RecordedTurnStep[] {
    return this.steps.filter((step) => step.position.turn === turn)
  }

  endingOfTurn(turn: number): RecordedEnding | null {
    return this.endings.find((ending) => ending.turn === turn) ?? null
  }
}
