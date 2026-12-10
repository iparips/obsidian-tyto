import { describe, expect, it } from 'vitest'
import { SearchHit } from '../models/search-hit'
import { NoteDate } from '../daily-notes/note-date'

const PATH = 'Notes/a.md'
const DAILY = 'Week-43/10-22-Thu.md'

describe('SearchHit', () => {
  describe('describe', () => {
    it('reads as before when no match falls outside the excerpt', () => {
      expect(new SearchHit(PATH, 2, 'an excerpt').describe()).toBe(
        'Notes/a.md (2 matches): an excerpt',
      )
    })

    it('counts the matches outside the excerpt on an undated row', () => {
      expect(new SearchHit(PATH, 3, 'an excerpt', null, 2).describe()).toBe(
        'Notes/a.md (3 matches, 2 outside the excerpt): an excerpt',
      )
    })

    it('counts the matches outside the excerpt after the date on a dated row', () => {
      const date = new NoteDate(DAILY, '2026-10-22', false)

      expect(new SearchHit(DAILY, 2, 'an excerpt', date, 1).describe()).toBe(
        'Week-43/10-22-Thu.md (2026-10-22, 2 matches, 1 outside the excerpt): an excerpt',
      )
    })
  })
})
