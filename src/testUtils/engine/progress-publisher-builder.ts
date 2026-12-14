import { TurnProgressPublisher } from '../../engine/turn-progress-publisher'
import { SilentTurnProgressPublisher } from '../../engine/silent-turn-progress-publisher'

// A publisher listening only to the events a test names, silent on the rest.
export const aProgressPublisher = (
  overrides: Partial<TurnProgressPublisher>,
): TurnProgressPublisher => Object.assign(new SilentTurnProgressPublisher(), overrides)
