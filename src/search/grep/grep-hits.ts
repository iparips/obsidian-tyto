import { SearchHit } from './search-hit'
import { ResultOrder } from '../models/result-order'

// The total is held beside the rows rather than derived from them, because the
// rows are what survived the cap and the total is what the model must be told
// about (FR13).
export class GrepHits {
  // eslint-disable-next-line max-params -- Each field is a separate fact the report states
  constructor(
    readonly hits: readonly SearchHit[],
    readonly total: number,
    // How many notes the narrowing let through for the pattern to read, so a
    // miss can say what it read.
    readonly notesAdmitted: number,
    // Where any note searched was given a year by D8's rule, which the model is told to say.
    readonly yearAssumed: boolean,
    // The order the rows are in, which is path order where a date order was
    // asked of a vault that dates no notes.
    readonly appliedOrder: ResultOrder,
  ) {}

  wasTrimmed(): boolean {
    return this.total > this.hits.length
  }
}
