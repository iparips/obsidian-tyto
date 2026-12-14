import { TurnProgressPublisher } from './turn-progress-publisher'

// A turn nobody watches, which is still a working engine.
export class SilentTurnProgressPublisher implements TurnProgressPublisher {
  publishModelAnswer(): void {}
  publishSessionRetargeted(): void {}
  publishInstructionsResolved(): void {}
  publishSkillLoaded(): void {}
  publishTurnRetargeted(): void {}
  publishRunningLow(): void {}
  publishProgressLine(): void {}
  publishSpend(): void {}
  publishModelCallStarted(): void {}
  publishModelCallEnded(): void {}
}
