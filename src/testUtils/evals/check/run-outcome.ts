/* eslint-disable max-classes-per-file -- The union and its three states read as one definition */
import { CheckedAssertion } from './checked-assertion'

export type RunOutcome = RunPassed | RunFailed | RunErrored

export class RunPassed {
  readonly kind = 'passed'
  constructor(readonly assertions: readonly CheckedAssertion[]) {}
}

export class RunFailed {
  readonly kind = 'failed'
  constructor(readonly assertions: readonly CheckedAssertion[]) {}

  getBroken(): readonly CheckedAssertion[] {
    return this.assertions.filter((assertion) => !assertion.held)
  }
}

// The provider failed, which is not the model's failure (FR15).
export class RunErrored {
  readonly kind = 'errored'
  constructor(readonly reason: string) {}
}
/* eslint-enable max-classes-per-file -- the union ends with the file */
