import { NoteDate } from '../daily-notes/note-date'
import { MatchTally } from './match-tally'

// One matched note, already trimmed to an excerpt: the payload sent to the
// model is fixed per hit, whatever the size of the note it came from.
export class SearchHit {
  constructor(
    readonly path: string,
    readonly tally: MatchTally,
    readonly excerpt: string,
    readonly date: NoteDate | null = null,
  ) {}

  // A count rather than a decimal score, since a count is not a relevance
  // figure and rendering it as one invites the model to read it as ranking.
  describe(): string {
    return `${this.path} (${this.describeTally()}): ${this.excerpt}`
  }

  // The paths_only row, dated where the note records a day, so the model reads the date off the row.
  describePath(): string {
    return this.date === null ? this.path : `${this.path} (${this.date.isoDate})`
  }

  private describeTally(): string {
    const count = this.tally.describe()
    return this.date === null ? count : `${this.date.isoDate}, ${count}`
  }
}
