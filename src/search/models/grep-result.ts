import { SearchHit } from './search-hit'

// The total is held beside the rows rather than derived from them, because the
// rows are what survived the cap and the total is what the model must be told
// about (FR13).
export class GrepResult {
  constructor(
    readonly hits: readonly SearchHit[],
    readonly total: number,
    readonly pathsOnly: boolean,
    // A narrowing that admitted no note at all, which is not the same answer as
    // a text that is absent (FR6c). Reporting it as no match would tell the
    // model its text is missing when what is wrong is its scope.
    readonly readNothing: boolean = false,
    // How many notes the pattern ran against, so a miss can say what it read.
    readonly notesSearched: number = 0,
    // Where any note searched was given a year by D8's rule, which the model is told to say.
    readonly yearAssumed: boolean = false,
    // A note_name_date sort in a vault that dates no notes, so the rows are in path order.
    readonly dateOrderUnavailable: boolean = false,
  ) {}

  wasTrimmed(): boolean {
    return this.total > this.hits.length
  }
}
