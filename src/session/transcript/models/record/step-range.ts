// Half-open at the top while the step is still the last one recorded: an index
// range into the panel's steps, closed by the next recording or the turn's end.
// A range rather than a count, because a count only means anything while this
// process is publishing.
export class StepRange {
  constructor(
    readonly first: number,
    readonly last: number,
  ) {}

  isEmpty(): boolean {
    return this.last < this.first
  }

  extendedTo(index: number): StepRange {
    return new StepRange(this.first, index)
  }
}
