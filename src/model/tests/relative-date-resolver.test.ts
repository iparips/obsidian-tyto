import { describe, expect, it } from 'vitest'
import { RelativeDateResolver } from '../relative-date-resolver'
import { UnresolvedDate } from '../unresolved-date'
import { CalendarSpan } from '../calendar-span'

const FRIDAY = new Date(2026, 8, 11)
const WEDNESDAY = new Date(2026, 8, 9)
const SATURDAY = new Date(2026, 8, 12)

const resolve = (phrase: string, now: Date = FRIDAY) =>
  new RelativeDateResolver(now).resolve(phrase)

const isoOf = (phrase: string, now: Date = FRIDAY): string => {
  const resolution = resolve(phrase, now)
  if (resolution.kind !== 'day') throw new Error(`expected "${phrase}" to resolve to a day`)
  return resolution.isoDate()
}

const spanOf = (phrase: string, now: Date = FRIDAY): CalendarSpan => {
  const resolution = resolve(phrase, now)
  if (resolution.kind !== 'span') throw new Error(`expected "${phrase}" to resolve to a span`)
  return resolution
}

const reasonOf = (phrase: string, now: Date = FRIDAY): string => {
  const resolution = resolve(phrase, now)
  if (resolution.kind !== 'unresolved') throw new Error(`expected "${phrase}" to refuse`)
  return resolution.reason
}

describe('RelativeDateResolver', () => {
  // The reference date is Friday 2026-09-11, the day of the reported turn.
  describe('when a phrase names one day', () => {
    it('reads a weekday shifted back a week as the Friday of the previous week', () => {
      expect(isoOf('last Friday')).toBe('2026-09-04')
    })

    it('reads a weekday named with the week it fell in', () => {
      expect(isoOf('Saturday last week')).toBe('2026-09-05')
    })

    it('counts back a number of days when the phrase gives an offset', () => {
      expect(isoOf('3 days ago')).toBe('2026-09-08')
    })

    it('passes a phrase that is already a date through as itself', () => {
      expect(isoOf('2026-09-04')).toBe('2026-09-04')
    })

    it('reads a date out of surrounding prose, so the phrase needs no cleaning up', () => {
      expect(isoOf('the beautiful Saturday')).toBe('2026-09-12')
    })
  })

  // The instant is the reference date, so the same phrase said on two days is
  // two dates. This is what keeps the tool and the date line agreeing.
  describe('when the same phrase is resolved from a different instant', () => {
    it('reaches the same Friday from midweek, since the week has not turned over', () => {
      expect(isoOf('last Friday', WEDNESDAY)).toBe('2026-09-04')
    })

    it('reads last Friday on a Saturday as the Friday just gone', () => {
      expect(isoOf('last Friday', SATURDAY)).toBe('2026-09-11')
    })
  })

  describe('when a phrase names no single day', () => {
    it('refuses a phrase holding no date at all, and says to ask the user', () => {
      expect(reasonOf('my todo list')).toContain(
        'Where the user named no direction at all, ask which dates they mean',
      )
    })

    // The common miss, and the one the refusal names: a length of time could be
    // counted in either direction, so it is not a day, but it is no longer said to
    // resolve to nothing, since "the past three weeks" now names a span.
    it('refuses a duration, naming a day and a span it could be', () => {
      expect(reasonOf('three weeks')).toBe(
        'no date in "three weeks": name a day, as "three weeks ago" does, or a span back to ' +
          'today, as "the past three weeks" does. Where the user named no direction at all, ' +
          'ask which dates they mean rather than trying more wordings.',
      )
    })

    it('resolves the same span once a direction is given', () => {
      expect(isoOf('three weeks ago')).toBe('2026-08-21')
    })

    it('names both dates when a phrase parses to two, rather than taking the first', () => {
      expect(reasonOf('Friday or Saturday')).toContain(
        '"Friday or Saturday" names more than one date: 2026-09-11 and 2026-09-12.',
      )
    })

    // A turn answered this refusal with five more wordings of the same day,
    // spending eight of its twenty steps on a date its first call had returned.
    it('says to ask rather than reword, since a rewording asks the same question', () => {
      expect(reasonOf('Friday or Saturday')).toContain('rather than rewording the phrase')
    })

    // One result, so the count cannot catch it: a bare month name knows a month
    // and no day, where every resolvable phrase knows a day or a weekday.
    it('resolves a bare month as a span to search rather than a day to ask for', () => {
      expect(spanOf('September').describe()).toBe(
        '"September" names a month, not a day: September 2026, 2026-09-01 to 2026-09-30, weeks 36 to 40. ' +
          'Search it with one grep_notes call from 2026-09-01 to 2026-09-30, which covers every ' +
          'daily note in it, rather than asking the user which day they mean.',
      )
    })

    it('resolves a year as a span with no weeks', () => {
      expect(spanOf('last year').describe()).toBe(
        '"last year" names a year, not a day: 2025, 2025-01-01 to 2025-12-31. ' +
          'Search it with one grep_notes call from 2025-01-01 to 2025-12-31, which covers every ' +
          'daily note in it, rather than asking the user which day they mean.',
      )
    })

    // chrono knows nothing of "this week", so there is no span to build and the
    // old refusal stands.
    it('refuses a phrase knowing neither day nor month nor year, and says to ask', () => {
      expect(reasonOf('this week')).toBe(
        '"this week" names no single day. Ask the user which date they mean.',
      )
    })

    it('carries no date on a refusal', () => {
      expect(resolve('a while back')).toBeInstanceOf(UnresolvedDate)
    })
  })

  // Fixed at Thursday 2026-11-19, the day the challenges question was asked.
  describe('when a phrase names a span chrono misreads', () => {
    const THURSDAY = new Date(2026, 10, 19)
    const rangeOf = (phrase: string) => spanOf(phrase, THURSDAY).isoRange()

    it.each(['the last month', 'last month', 'the past month', 'in the last month'])(
      'names one month back to today for "%s"',
      (phrase) => {
        expect(rangeOf(phrase)).toBe('2026-10-19 to 2026-11-19')
      },
    )

    it.each(['the past 30 days', 'last 30 days'])(
      'names 30 days back to today for "%s"',
      (phrase) => {
        expect(rangeOf(phrase)).toBe('2026-10-20 to 2026-11-19')
      },
    )

    it('names a number of weeks back to today', () => {
      expect(rangeOf('the last 2 weeks')).toBe('2026-11-05 to 2026-11-19')
    })

    it('reads a number word up to twelve', () => {
      expect(rangeOf('the past twelve days')).toBe('2026-11-07 to 2026-11-19')
    })

    it('names a month of this year', () => {
      expect(rangeOf('October this year')).toBe('2026-10-01 to 2026-10-31')
    })

    it.each(['October last year', 'October of last year'])(
      'names a month of last year for "%s"',
      (phrase) => {
        expect(rangeOf(phrase)).toBe('2025-10-01 to 2025-10-31')
      },
    )

    it('matches whatever the case, as a transcript capitalises', () => {
      expect(rangeOf('The Past Month')).toBe('2026-10-19 to 2026-11-19')
    })

    it('names the grep_notes call that covers it, with its from and to', () => {
      expect(spanOf('the last month', THURSDAY).describe()).toBe(
        '"the last month" names a span back to today, not a day, 2026-10-19 to 2026-11-19, ' +
          'weeks 43 to 47. Search it with one grep_notes call from 2026-10-19 to 2026-11-19, ' +
          'which covers every daily note in it, rather than asking the user which day they mean.',
      )
    })

    it('resolves a day as today does', () => {
      expect(isoOf('yesterday', THURSDAY)).toBe('2026-11-18')
    })
  })
})
