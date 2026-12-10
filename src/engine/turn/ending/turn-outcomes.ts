import { Outcomes } from '../../../shared/models/outcome'
import { RepeatedRefusalCounter } from '../spending/repeated-refusal-counter'
import { TurnEndingKind } from '../../../model'
import { EndedTurn, TurnStepOutcomes } from './turn-step-outcome'

// The endings a turn reaches without writing anything down, built from what the
// turn spent rather than from anything it holds. The endings that do write to
// history are TurnEndingService. Each names the ending it is, so the two read
// the same way at the call site and neither is paired with a kind by hand.
export class TurnOutcomes {
  // Ends on the reason itself, since a model refused the same way twice will
  // spend every remaining step being refused a third way.
  static stuck(refusals: RepeatedRefusalCounter): EndedTurn {
    return TurnStepOutcomes.endedTurn(
      TurnEndingKind.Stuck,
      Outcomes.failure('chat', refusals.message()),
    )
  }

  // Points at the steps list rather than repeating it: every step is numbered
  // there, so where the turn went is already on screen.
  static exhausted(maxIterations: number): EndedTurn {
    return TurnStepOutcomes.endedTurn(
      TurnEndingKind.Exhausted,
      Outcomes.failure(
        'chat',
        `${TurnOutcomes.ranOutLine(maxIterations)} The steps list shows where they went.`,
      ),
    )
  }

  // The summary is the record of the turn, so the line states only the fact.
  static exhaustedAfterSummary(maxIterations: number, summary: string): EndedTurn {
    return TurnStepOutcomes.endedTurn(
      TurnEndingKind.Exhausted,
      Outcomes.failure('chat', TurnOutcomes.ranOutLine(maxIterations)),
      summary,
    )
  }

  private static ranOutLine(maxIterations: number): string {
    return `Tyto ran out of steps for this turn after ${maxIterations}.`
  }

  // The history keeps the fact rather than the partial results, so the next turn
  // knows the work stopped without being invited to resume it.
  static cancelledNote(written: readonly string[]): string {
    if (written.length === 0) return 'The user stopped this turn. Nothing was changed.'
    return `The user stopped this turn. Already changed: ${written.join(', ')}.`
  }
}
