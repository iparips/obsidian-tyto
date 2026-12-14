import { describe, expect, it } from 'vitest'
import { SearchHit } from '../search-hit'
import { MatchTally } from '../match-tally'
import { NoteDate } from '../../daily-notes/note-date'

const DAILY = 'Week-43/10-22-Thu.md'

describe('SearchHit', () => {
  describe('describe', () => {
    it('counts the matches outside the excerpt after the date on a dated row', () => {
      const date = new NoteDate(DAILY, '2026-10-22', false)

      expect(new SearchHit(DAILY, new MatchTally(2, 1), 'an excerpt', date).describe()).toBe(
        'Week-43/10-22-Thu.md (2026-10-22, 2 matches, 1 outside the excerpt): an excerpt',
      )
    })
  })
})
