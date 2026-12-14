import { NoteDetails } from './prompt/note-details'
import { Today } from './today'
import { TurnBudget } from './turn-budget'

// Where the turn stands at one turn step: the target can move mid-turn, the
// budget is read before each call and today per call.
export class StepContext {
  constructor(
    readonly note: NoteDetails | null,
    // Which turn of the session this is. Carried so the note context can say
    // it, which is what lets the model read an edit result's turn number as
    // recency rather than as a bare label.
    readonly turnNumber: number = 1,
    // Read from the harness's clock, so the prompt and resolve_date name the same day.
    readonly today: Today = Today.of(),
    // What is left of the turn's allowance, read before this ask.
    readonly budget: TurnBudget,
  ) {}
}
