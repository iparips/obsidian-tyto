import { StepRange } from './step-range'

// The slice of chat history the step carried, and the progress lines running its
// tool calls produced, which grow as lines land.
export class StepRanges {
  constructor(
    readonly history: StepRange,
    readonly progressLines: StepRange,
  ) {}

  withProgressLines(progressLines: StepRange): StepRanges {
    return new StepRanges(this.history, progressLines)
  }
}
