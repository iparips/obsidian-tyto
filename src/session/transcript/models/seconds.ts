// The one place a duration becomes text, so every transcript line agrees.
export class Seconds {
  // 3400 reads "3.4 s".
  static of(durationMs: number): string {
    return `${(durationMs / 1000).toFixed(1)} s`
  }
}
