import { formatDuration, intervalToDuration } from 'date-fns'

// How long a suite took, in words: "16 minutes 35 seconds". date-fns drops
// the milliseconds and returns nothing for less than a second.
export class ElapsedTime {
  static describe(start: Date, end: Date): string {
    return formatDuration(intervalToDuration({ start, end })) || 'under a second'
  }
}
