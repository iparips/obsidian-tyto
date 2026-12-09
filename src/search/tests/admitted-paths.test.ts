import { describe, expect, it } from 'vitest'
import { AdmittedPaths } from '../models/admitted-paths'
import { NoteDate } from '../daily-notes/note-date'

const DATED = 'Daily/2026-11-18.md'
const UNDATED = 'Reference/Hiking gear.md'

describe('AdmittedPaths', () => {
  describe('getDateOf', () => {
    describe('when built with dates', () => {
      const date = new NoteDate(DATED, '2026-11-18', false)
      const admitted = new AdmittedPaths([DATED, UNDATED], false, [date])

      it('returns the date of a dated path', () => {
        expect(admitted.getDateOf(DATED)).toBe(date)
      })

      it('returns null for an admitted path with no date', () => {
        expect(admitted.getDateOf(UNDATED)).toBeNull()
      })
    })

    it('returns null when built without dates', () => {
      expect(new AdmittedPaths([DATED]).getDateOf(DATED)).toBeNull()
    })
  })
})
