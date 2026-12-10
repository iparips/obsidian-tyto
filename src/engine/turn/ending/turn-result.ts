import { Outcome } from '../../../shared/models/outcome'
import { TurnEndingKind } from '../../../model'
import { EndedTurn } from './turn-step-outcome'

// What a finished turn hands back: the outcome the panel acts on, and the kind
// it cannot read off that outcome. A class rather than a pair, so the panel asks
// a question rather than destructuring a position.
export class TurnResult {
  private constructor(
    readonly kind: TurnEndingKind,
    readonly outcome: Outcome<string>,
    readonly closingSummary: string | null,
  ) {}

  static of(
    kind: TurnEndingKind,
    outcome: Outcome<string>,
    closingSummary: string | null = null,
  ): TurnResult {
    return new TurnResult(kind, outcome, closingSummary)
  }

  static ofEndedTurn(endedTurn: EndedTurn): TurnResult {
    return new TurnResult(endedTurn.kind, endedTurn.outcome, endedTurn.closingSummary)
  }

  answered(): boolean {
    return this.kind === TurnEndingKind.Answered
  }
}
