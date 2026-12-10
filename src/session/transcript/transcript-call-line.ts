import { ProviderCall } from './models/transcript-record'
import { StepCharge } from '../../engine/transcript-writing/step-charge'
import { Seconds } from './models/seconds'
import { TokenRate } from './models/token-rate'

// The line opening a step's Response block. The duration shares the line Spend
// already holds, so a step keeps its one line; an untimed step reads as before.
export class TranscriptCallLine {
  static of(charge: StepCharge | null, providerCall: ProviderCall | null): string[] {
    const spend = charge ? [TranscriptCallLine.spend(charge)] : []
    if (!providerCall) return spend.map((line) => `- ${line}`)
    return [`- ${[`Call: ${TranscriptCallLine.call(providerCall)}`, ...spend].join('. ')}`]
  }

  // Only where a charge was recorded: a step whose provider call failed drew
  // none, and inventing a number would report a charge the turn never took.
  private static spend(charge: StepCharge): string {
    return `Spend: ${charge.charged} charged, ${charge.usedAfter} of ${charge.budget} used`
  }

  private static call(providerCall: ProviderCall): string {
    const duration = TranscriptCallLine.describeWaitAndRate(providerCall)
    const usage = providerCall.usage
    if (!usage) return duration
    return `${duration}, ${TranscriptCallLine.tokens(usage.prompt)} prompt and ${TranscriptCallLine.tokens(usage.completion)} completion tokens`
  }

  // The rate needs usage, so a call with none reads as its wait alone.
  private static describeWaitAndRate(providerCall: ProviderCall): string {
    const rate = providerCall.getOutputTokensPerSecond()
    const wait = TranscriptCallLine.describeWait(providerCall)
    return rate === null ? wait : `${wait}, ${TokenRate.of(rate)}`
  }

  // Read by the no-reply line too, which is where a cancelled step names its first answer.
  static describeWait(providerCall: ProviderCall): string {
    const duration = Seconds.of(providerCall.durationMs)
    const firstAnswerMs = providerCall.getFirstAnswerMs()
    return firstAnswerMs === null
      ? duration
      : `${duration}, first answer ${Seconds.of(firstAnswerMs)}`
  }

  // en-US rather than the machine's locale, so a pasted transcript reads the same anywhere.
  private static tokens(count: number): string {
    return count.toLocaleString('en-US')
  }
}
