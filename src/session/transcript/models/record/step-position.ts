// Where a step sits: the conversation turn it belongs to, and its place in it.
export class StepPosition {
  constructor(
    readonly turn: number,
    readonly step: number,
  ) {}
}
