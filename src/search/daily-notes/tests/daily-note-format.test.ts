import type { Moment } from 'moment'
import { moment as obsidianMoment } from 'obsidian'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DailyNoteFormat } from '../daily-note-format'
import { NoteDate } from '../note-date'

const WEEKLY = '[Week-]WW/MM-DD-ddd'
const JOURNAL = '1 - Journal/Weekly'
const ARCHIVE = '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec'
const THURSDAY = new Date(2026, 10, 19)

const parse = obsidianMoment as unknown as (input: string, format: string, strict: boolean) => Moment

const dateOf = (format: string, path: string, today = THURSDAY) =>
  new DailyNoteFormat(format).dateOf(path, today)

describe('DailyNoteFormat', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  // dateOf splices a year on because of these two facts about moment 2.31.0.
  describe('moment, as Obsidian ships it', () => {
    it('checks no weekday and takes the system year when the input has no year', () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(2026, 5, 1))

      const parsed = parse('Week-47/11-19-Fri', WEEKLY, true)

      expect([parsed.isValid(), parsed.format('YYYY-MM-DD')]).toEqual([true, '2026-11-19'])
    })

    it('rejects a weekday that disagrees once the input has a year', () => {
      expect(parse('Week-47/11-19-Fri 2000', `${WEEKLY} YYYY`, true).isValid()).toBe(false)
    })
  })

  describe('dateOf', () => {
    describe('when the format names a weekday but no year', () => {
      it('dates a note in the journal root', () => {
        expect(dateOf(WEEKLY, `${JOURNAL}/Week-47/11-19-Thu.md`)).toEqual(
          new NoteDate(`${JOURNAL}/Week-47/11-19-Thu.md`, '2026-11-19', false),
        )
      })

      it('dates an archived note by its year folder', () => {
        expect(dateOf(WEEKLY, `${ARCHIVE}/Week-44/10-27-Tue.md`)?.isoDate).toBe('2026-10-27')
      })

      it('takes the year folder over the weekday rule', () => {
        const path = '5 - Archive/2025/Journal/Week-49/12-04-Thu.md'

        expect(dateOf(WEEKLY, path)?.isoDate).toBe('2025-12-04')
      })

      it('takes the year nearest today when it lies ahead', () => {
        expect(dateOf(WEEKLY, `${JOURNAL}/Week-47/11-20-Fri.md`)?.isoDate).toBe('2026-11-20')
      })

      it('takes the year nearest today when it lies behind', () => {
        expect(dateOf(WEEKLY, `${JOURNAL}/Week-49/12-04-Thu.md`)).toEqual(
          new NoteDate(`${JOURNAL}/Week-49/12-04-Thu.md`, '2025-12-04', false),
        )
      })

      it('leaves undated a weekday its year folder disagrees with', () => {
        expect(dateOf(WEEKLY, `${ARCHIVE}/Week-47/11-19-Fri.md`)).toBeNull()
      })

      it('leaves undated a week number that disagrees with the date', () => {
        expect(dateOf(WEEKLY, `${JOURNAL}/Week-01/11-19-Thu.md`)).toBeNull()
      })

      it('dates a 29 February whatever the system year', () => {
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(new Date(2027, 5, 1))

        expect(dateOf(WEEKLY, `${JOURNAL}/Week-09/02-29-Thu.md`)?.isoDate).toBe('2024-02-29')
      })

      it('dates a 29 February under its year folder', () => {
        const path = '5 - Archive/2024/Journal/Week-09/02-29-Thu.md'

        expect(dateOf(WEEKLY, path)?.isoDate).toBe('2024-02-29')
      })

      it('leaves a note that is not named for a day undated', () => {
        expect(dateOf(WEEKLY, `${JOURNAL}/Week-47/Plan.md`)).toBeNull()
      })

      it('leaves a path with fewer segments than the format undated', () => {
        expect(dateOf(WEEKLY, '11-19-Thu.md')).toBeNull()
      })
    })

    describe('when the format names neither year nor weekday', () => {
      it('dates a day up to a week ahead as this year', () => {
        expect(dateOf('MM-DD', 'Daily/11-20.md')).toEqual(
          new NoteDate('Daily/11-20.md', '2026-11-20', true),
        )
      })

      it('dates a day past a week ahead as last year', () => {
        expect(dateOf('MM-DD', 'Daily/11-27.md')?.isoDate).toBe('2025-11-27')
      })

      it('dates a December note read in January as last December', () => {
        expect(dateOf('MM-DD', 'Daily/12-04.md', new Date(2027, 0, 10))?.isoDate).toBe(
          '2026-12-04',
        )
      })

      it('dates a January note read in February as this January', () => {
        expect(dateOf('MM-DD', 'Daily/01-02.md', new Date(2027, 1, 10))?.isoDate).toBe(
          '2027-01-02',
        )
      })

      it('dates a 29 February as the last leap year', () => {
        expect(dateOf('MM-DD', 'Daily/02-29.md')?.isoDate).toBe('2024-02-29')
      })
    })

    describe('when the format names a year', () => {
      it('dates a note under any folder, the year not assumed', () => {
        expect(dateOf('YYYY-MM-DD', 'Old/Daily/2025-03-04.md')).toEqual(
          new NoteDate('Old/Daily/2025-03-04.md', '2025-03-04', false),
        )
      })

      it('leaves a day that does not exist undated', () => {
        expect(dateOf('YYYY-MM-DD', '2025-02-30.md')).toBeNull()
      })
    })

    describe('when the note was named before the format changed', () => {
      it('dates a note named by its ISO date', () => {
        expect(dateOf(WEEKLY, 'Journal/2025-03-04.md')).toEqual(
          new NoteDate('Journal/2025-03-04.md', '2025-03-04', false),
        )
      })

      it('dates a note whose name holds an ISO date', () => {
        expect(dateOf(WEEKLY, 'Meetings/2025-03-04 Meeting.md')?.isoDate).toBe('2025-03-04')
      })
    })
  })
})
