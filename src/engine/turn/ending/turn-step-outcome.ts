/* eslint-disable max-classes-per-file -- TurnStepOutcome, its two states and their factory */
import { Outcome } from '../../../shared/models/outcome'
import { TurnEndingKind } from '../../../model'

// What one step of the loop decided: the turn ended here, or it has more to do.
// Two states rather than a nullable outcome, so a step that keeps going says so
// rather than returning nothing and leaving the loop to read the absence.
export type TurnStepOutcome = EndedTurn | TurnContinues

// The step reached an ending, and the outcome it carries is the turn's. The
// kind travels beside it because the outcome cannot say which ending it was:
// TurnOutcomes builds exhausted and stuck as the same chat failure.
export class EndedTurn {
  constructor(
    readonly kind: TurnEndingKind,
    readonly outcome: Outcome<string>,
    // The model's words above the harness line, on an exhausted turn that got them.
    readonly closingSummary: string | null = null,
  ) {}

  turnEnded(): this is EndedTurn {
    return true
  }
}

// The step did its work and settled nothing, so the loop runs another.
class TurnContinues {
  turnEnded(): this is EndedTurn {
    return false
  }
}

// Built here rather than at the call sites, so a step reads as the decision it
// made rather than as the class it constructs.
export class TurnStepOutcomes {
  static endedTurn(
    kind: TurnEndingKind,
    outcome: Outcome<string>,
    closingSummary: string | null = null,
  ): EndedTurn {
    return new EndedTurn(kind, outcome, closingSummary)
  }

  static keepGoing(): TurnStepOutcome {
    return new TurnContinues()
  }
}
/* eslint-enable max-classes-per-file -- the union ends with the file */
