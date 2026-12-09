import { describe, expect, it } from 'vitest'
import { DailyNoteFormat } from '../daily-note-format'
import { DailyNoteSpan } from '../daily-note-span'
import { aDailyNoteSpan } from '../../../testUtils/builders'

const FORMAT = new DailyNoteFormat('[Week-]WW/MM-DD-ddd')
const THURSDAY = new Date(2026, 10, 19)
const WEEKLY = '1 - Journal/Weekly'

const refusalOf = (
  from: string | undefined,
  to: string | undefined,
  format: DailyNoteFormat | null = FORMAT,
) => {
  const outcome = DailyNoteSpan.of(from, to, format, THURSDAY)
  return outcome.hasFailed() ? outcome.message : null
}

describe('DailyNoteSpan', () => {
  describe('of', () => {
    it('answers no span when neither from nor to is sent, even where the vault dates no notes', () => {
      const outcome = DailyNoteSpan.of(undefined, undefined, null, THURSDAY)

      expect(outcome.succeeded() && outcome.value).toBeNull()
    })

    it('refuses a value that is not a date, naming the format and resolve_date', () => {
      expect(refusalOf('last month', '2026-11-19')).toBe(
        'from "last month" is not a date written YYYY-MM-DD, such as 2026-10-19. ' +
          "Send the dates resolve_date gave, not the user's words.",
      )
    })

    it('refuses a day that does not exist', () => {
      expect(refusalOf('2026-02-01', '2026-02-30')).toContain('to "2026-02-30" is not a date')
    })

    it('refuses a date that is not zero-padded', () => {
      expect(refusalOf('2026-1-5', undefined)).toContain('from "2026-1-5" is not a date')
    })

    it('refuses a from later than to, naming both', () => {
      expect(refusalOf('2026-11-19', '2026-10-19')).toBe(
        'from 2026-11-19 is later than to 2026-10-19; send the earlier day as from.',
      )
    })

    it('refuses when the vault dates no notes, saying the core plugin is off', () => {
      expect(refusalOf('2026-10-19', '2026-11-19', null)).toBe(
        'This vault dates no notes, because the Daily notes core plugin is off, so from and to ' +
          'cannot be applied. Search with path_pattern instead.',
      )
    })

    it('runs from alone to today', () => {
      expect(aDailyNoteSpan('2026-10-19', undefined).to).toBe('2026-11-19')
    })

    it('gives to alone no first day', () => {
      expect(aDailyNoteSpan(undefined, '2026-11-19').from).toBeNull()
    })
  })

  describe('admits', () => {
    const span = aDailyNoteSpan('2026-11-16', '2026-11-18')

    it('admits a note dated on from', () => {
      expect(span.admits(`${WEEKLY}/Week-47/11-16-Mon.md`)).toBe(true)
    })

    it('admits a note dated on to', () => {
      expect(span.admits(`${WEEKLY}/Week-47/11-18-Wed.md`)).toBe(true)
    })

    it('refuses a note dated the day before from', () => {
      expect(span.admits(`${WEEKLY}/Week-47/11-15-Sun.md`)).toBe(false)
    })

    it('refuses a note dated the day after to', () => {
      expect(span.admits(`${WEEKLY}/Week-47/11-19-Thu.md`)).toBe(false)
    })

    it('refuses an undated note', () => {
      expect(span.admits(`${WEEKLY}/Week-47/Plan.md`)).toBe(false)
    })

    it('admits every dated note up to to when there is no from', () => {
      expect(aDailyNoteSpan(undefined, '2026-11-18').admits('Old/2019-01-01.md')).toBe(true)
    })
  })

  describe('isYearAssumedForAny', () => {
    it('answers true when any path was given an assumed year', () => {
      const span = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')

      expect(span.isYearAssumedForAny(['Daily/11-02.md'])).toBe(true)
    })

    it('answers false for a format with a weekday', () => {
      const span = aDailyNoteSpan('2026-11-01', undefined)

      expect(span.isYearAssumedForAny([`${WEEKLY}/Week-47/11-18-Wed.md`])).toBe(false)
    })
  })

  describe('describe', () => {
    it('names both days of a span with from and to', () => {
      expect(aDailyNoteSpan('2026-10-19', '2026-11-19').describe()).toBe('2026-10-19 to 2026-11-19')
    })

    it('names only the last day of a span with to alone', () => {
      expect(aDailyNoteSpan(undefined, '2026-11-19').describe()).toBe('any day up to 2026-11-19')
    })
  })
})
