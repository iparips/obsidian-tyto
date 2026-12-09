import { describe, expect, it } from 'vitest'
import { DailyNoteFormat } from '../daily-note-format'
import { DailyNoteSpan } from '../daily-note-span'
import { NoteDate } from '../note-date'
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

    it('refuses a from alone that is later than today, naming today', () => {
      expect(refusalOf('2026-12-01', undefined)).toBe(
        'from 2026-12-01 is later than today, 2026-11-19, which a span with no to runs up to; ' +
          'send a from on or before today.',
      )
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

  describe('findDatedIn', () => {
    const span = aDailyNoteSpan('2026-11-16', '2026-11-18')
    const datesIn = (paths: string[], within = span) =>
      within.findDatedIn(paths).map((date) => date.isoDate)

    it('keeps a note dated on from', () => {
      expect(datesIn([`${WEEKLY}/Week-47/11-16-Mon.md`])).toEqual(['2026-11-16'])
    })

    it('keeps a note dated on to', () => {
      expect(datesIn([`${WEEKLY}/Week-47/11-18-Wed.md`])).toEqual(['2026-11-18'])
    })

    it('leaves out a note dated the day before from', () => {
      expect(datesIn([`${WEEKLY}/Week-47/11-15-Sun.md`])).toEqual([])
    })

    it('leaves out a note dated the day after to', () => {
      expect(datesIn([`${WEEKLY}/Week-47/11-19-Thu.md`])).toEqual([])
    })

    it('leaves out an undated note', () => {
      expect(datesIn([`${WEEKLY}/Week-47/Plan.md`])).toEqual([])
    })

    it('keeps every dated note up to to when there is no from', () => {
      expect(datesIn(['Old/2019-01-01.md'], aDailyNoteSpan(undefined, '2026-11-18'))).toEqual([
        '2019-01-01',
      ])
    })

    it('carries whether each kept note had its year assumed', () => {
      const yearless = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')

      expect(yearless.findDatedIn(['Daily/11-02.md', 'Old/2026-11-03.md'])).toEqual([
        new NoteDate('Daily/11-02.md', '2026-11-02', true),
        new NoteDate('Old/2026-11-03.md', '2026-11-03', false),
      ])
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
