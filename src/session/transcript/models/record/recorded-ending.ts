import { TurnEndingKind } from '../../../../model'

// How a turn ended, and the step the harness decided it at. Both are needed:
// the same ending at step 1 and at step 20 are different failures.
export class RecordedEnding {
  constructor(
    readonly turn: number,
    readonly kind: TurnEndingKind,
    readonly step: number,
  ) {}
}
