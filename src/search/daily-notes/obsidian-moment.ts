import type { Moment } from 'moment'
import { moment } from 'obsidian'

// Obsidian types moment as a namespace import, which esModuleInterop leaves uncallable.
const callable = moment as unknown as (input: string, format: string, strict: boolean) => Moment

// The moment Obsidian ships, in its locale, reached through one cast.
export class ObsidianMoment {
  static readonly ISO = 'YYYY-MM-DD'

  static parseStrict(input: string, format: string): Moment {
    return callable(input, format, true)
  }

  // The local calendar day, since a span has no times or time zones.
  static formatIso(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
  }
}
