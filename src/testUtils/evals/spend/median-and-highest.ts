// Of an even count the median is the mean of the middle two, as StreamMedians takes it.
export class MedianAndHighest {
  private constructor(
    readonly median: number,
    readonly highest: number,
  ) {}

  // Null figures are left out; null when none is left.
  static of(figures: readonly (number | null)[]): MedianAndHighest | null {
    const sorted = figures.filter((figure) => figure !== null).sort((a, b) => a - b)
    if (sorted.length === 0) return null
    return new MedianAndHighest(MedianAndHighest.getMedian(sorted), sorted[sorted.length - 1])
  }

  private static getMedian(sorted: readonly number[]): number {
    const middle = Math.floor(sorted.length / 2)
    if (sorted.length % 2 === 1) return sorted[middle]
    return (sorted[middle - 1] + sorted[middle]) / 2
  }
}
