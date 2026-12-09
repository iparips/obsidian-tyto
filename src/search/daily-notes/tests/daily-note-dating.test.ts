import { describe, expect, it } from 'vitest'
import { DailyNoteDating } from '../daily-note-dating'
import { DailyNoteFormat } from '../daily-note-format'
import { NoteDate } from '../note-date'
import { aDailyNoteDating } from '../../../testUtils/builders'

const THURSDAY = new Date(2026, 10, 19)
const WEDNESDAY = '1 - Journal/Weekly/Week-47/11-18-Wed.md'

describe('DailyNoteDating', () => {
  describe('of', () => {
    it('returns null when the vault has no format, since the plugin is off', () => {
      expect(DailyNoteDating.of(null, THURSDAY)).toBeNull()
    })

    it('returns a dating that dates by the format when one is given', () => {
      const dating = DailyNoteDating.of(new DailyNoteFormat('[Week-]WW/MM-DD-ddd'), THURSDAY)

      expect(dating?.findDatesIn([WEDNESDAY])).toEqual([
        new NoteDate(WEDNESDAY, '2026-11-18', false),
      ])
    })
  })

  describe('findDatesIn', () => {
    it('returns the date a daily note in the sample format records', () => {
      expect(aDailyNoteDating().findDatesIn([WEDNESDAY])).toEqual([
        new NoteDate(WEDNESDAY, '2026-11-18', false),
      ])
    })

    it('returns the date a note holds in its name as an ISO date', () => {
      const spec = '0 - Meta/Specs/2026-12-01 tag scheme.md'

      expect(aDailyNoteDating().findDatesIn([spec])).toEqual([
        new NoteDate(spec, '2026-12-01', false),
      ])
    })

    it('leaves out a note the format does not date', () => {
      expect(aDailyNoteDating().findDatesIn(['Reference/Hiking gear.md'])).toEqual([])
    })

    it('marks the year assumed for a yearless format with no year folder', () => {
      expect(aDailyNoteDating('MM-DD').findDatesIn(['Daily/11-02.md'])).toEqual([
        new NoteDate('Daily/11-02.md', '2026-11-02', true),
      ])
    })
  })
})
