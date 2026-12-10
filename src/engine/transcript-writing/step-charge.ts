// What one turn step drew of the turn's allowance. The three travel together so
// they cannot be recorded apart and disagree: charged carries the half a batch
// draws, where usedAfter is rounded as the counter rounds it.
export class StepCharge {
  constructor(
    readonly charged: number,
    readonly usedAfter: number,
    readonly budget: number,
  ) {}
}
