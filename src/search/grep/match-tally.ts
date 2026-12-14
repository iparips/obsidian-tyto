// How often a pattern matched one note, and how many of those the excerpt leaves out.
export class MatchTally {
  constructor(
    readonly count: number,
    readonly outsideExcerpt: number = 0,
  ) {}

  describe(): string {
    return this.describeCount() + this.describeOutside()
  }

  private describeCount(): string {
    return `${this.count} ${this.count === 1 ? 'match' : 'matches'}`
  }

  private describeOutside(): string {
    if (this.outsideExcerpt === 0) return ''
    return `, ${this.outsideExcerpt} outside the excerpt`
  }
}
