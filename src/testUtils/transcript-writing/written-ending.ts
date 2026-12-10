import { TurnEndingKind } from '../../model/history/turn-ending-kind'

export class WrittenEnding {
  constructor(
    readonly kind: TurnEndingKind,
    readonly historyLength: number,
    // How many calls had been written when the turn ended, across the session.
    readonly callsBefore: number,
  ) {}
}
