// The one place a rate becomes text, as Seconds is for a duration.
export class TokenRate {
  // 146.7 reads "147 tok/s".
  static of(tokensPerSecond: number): string {
    return `${Math.round(tokensPerSecond)} tok/s`
  }
}
