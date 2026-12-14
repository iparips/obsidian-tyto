import { NoteDate } from '../daily-notes/note-date'

// One matched note, already trimmed to an excerpt: the payload sent to the
// model is fixed per hit, whatever the size of the note it came from. The score
// is the match count, which is what that field always effectively held.
export class SearchHit {
  constructor(
    readonly path: string,
    readonly score: number,
    readonly excerpt: string,
    readonly date: NoteDate | null = null,
    readonly matchesOutsideExcerpt: number = 0,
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
    const count = SearchHit.matchCount(this.score) + this.describeOutside()
    return this.date === null ? count : `${this.date.isoDate}, ${count}`
  }

  private describeOutside(): string {
    if (this.matchesOutsideExcerpt === 0) return ''
    return `, ${this.matchesOutsideExcerpt} outside the excerpt`
  }

  private static matchCount(score: number): string {
    return `${score} ${score === 1 ? 'match' : 'matches'}`
  }
}
