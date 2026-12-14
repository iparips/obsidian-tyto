import { ProviderCall } from './record/provider-call'
import { Seconds } from './seconds'
import { TokenRate } from './token-rate'

// A call that never reached a figure is left out of its median, not counted as zero.
export class StreamMedians {
  private constructor(
    // Each null where no call reached one.
    readonly firstAnswerMs: number | null,
    readonly outputTokensPerSecond: number | null,
  ) {}

  static of(calls: readonly ProviderCall[]): StreamMedians {
    return new StreamMedians(
      StreamMedians.median(calls.map((call) => call.getFirstAnswerMs())),
      StreamMedians.median(calls.map((call) => call.getOutputTokensPerSecond())),
    )
  }

  // Each median as the transcript and summary.md phrase it, left out where no call reached it.
  describeFigures(): string[] {
    const firstAnswer =
      this.firstAnswerMs === null ? [] : [`first answer ${Seconds.of(this.firstAnswerMs)} median`]
    const rate =
      this.outputTokensPerSecond === null
        ? []
        : [`${TokenRate.of(this.outputTokensPerSecond)} median`]
    return [...firstAnswer, ...rate]
  }

  // Of an even count, the mean of the middle two.
  private static median(figures: readonly (number | null)[]): number | null {
    const sorted = figures.filter((figure) => figure !== null).sort((a, b) => a - b)
    if (sorted.length === 0) return null
    const middle = Math.floor(sorted.length / 2)
    if (sorted.length % 2 === 1) return sorted[middle]
    return (sorted[middle - 1] + sorted[middle]) / 2
  }
}
