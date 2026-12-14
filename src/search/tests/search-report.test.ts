import { describe, expect, it } from 'vitest'
import { SearchReport } from '../search-report'
import { GlobMatches } from '../models/glob-matches'
import { GrepHits } from '../grep/grep-hits'
import { SearchHit } from '../grep/search-hit'
import { MatchTally } from '../grep/match-tally'
import { NoteDate } from '../daily-notes/note-date'
import { GrepRequest } from '../grep/grep-request'
import { GrepNarrowing } from '../grep/grep-narrowing'
import { ResultOrder } from '../models/result-order'
import { aDailyNoteSpan } from '../../testUtils/builders'

const NOTHING = new GlobMatches([], 0)
const PATH_ORDER = ResultOrder.of('path')
const DATE_ORDER = ResultOrder.of('note_name_date')

const aRequest = (
  pattern: string,
  pathsOnly = false,
  narrowing = new GrepNarrowing(null, [], null),
) => new GrepRequest(pattern, narrowing, pathsOnly)

// A glob matches notes, never folders, so a folder-shaped pattern always
// matches nothing. Told only "no notes match", the model retries variants of
// the same shape until the glob cap stops the turn.
describe('SearchReport', () => {
  describe('when a folder-shaped pattern matches nothing', () => {
    it('says a glob matches notes rather than folders when the last segment names one', () => {
      const report = SearchReport.ofGlob('1 - Journal/Weekly/Week-*', NOTHING)

      expect(report).toContain('this matches notes, not folders')
    })

    it('names the pattern that matched nothing, so the model sees what it asked for', () => {
      const report = SearchReport.ofGlob('1 - Journal/Weekly/Week-*', NOTHING)

      expect(report).toContain('no notes match 1 - Journal/Weekly/Week-*')
    })

    it('says how to list what is inside, so the next glob is a listing', () => {
      const report = SearchReport.ofGlob('1 - Journal/Weekly/Week-*', NOTHING)

      expect(report).toContain('end the pattern with /* or use **')
    })

    it('hints when a partial filename matched nothing, since widening is the fix', () => {
      const report = SearchReport.ofGlob('Journal/Week-35/08-28*', NOTHING)

      expect(report).toContain('this matches notes, not folders')
    })
  })

  describe('when a correct listing pattern matches nothing', () => {
    it('says only that nothing matched when the pattern lists a folder', () => {
      const report = SearchReport.ofGlob('1 - Journal/Weekly/Week-35/*', NOTHING)

      expect(report).toBe('no notes match 1 - Journal/Weekly/Week-35/*')
    })

    it('says only that nothing matched when the pattern names an extension', () => {
      const report = SearchReport.ofGlob('1 - Journal/Weekly/Week-35/*.md', NOTHING)

      expect(report).toBe('no notes match 1 - Journal/Weekly/Week-35/*.md')
    })

    it('says only that nothing matched when the pattern crosses folders', () => {
      const report = SearchReport.ofGlob('1 - Journal/**', NOTHING)

      expect(report).toBe('no notes match 1 - Journal/**')
    })

    it('says only that nothing matched when the pattern names one note', () => {
      const report = SearchReport.ofGlob('Journal/08-28-Fri.md', NOTHING)

      expect(report).toBe('no notes match Journal/08-28-Fri.md')
    })
  })

  describe('when the glob matches notes', () => {
    it('lists the paths when notes match', () => {
      const report = SearchReport.ofGlob('Journal/*.md', new GlobMatches(['Journal/a.md'], 1))

      expect(report).toBe('Journal/a.md')
    })
  })

  describe('ofSpanGrep', () => {
    const SPAN = '2026-10-19 to 2026-11-19'
    const HIT = new SearchHit(
      '1 - Journal/Weekly/Week-47/11-18-Wed.md',
      new MatchTally(1),
      'a hard week',
    )
    const SPAN_REQUEST = aRequest(
      'hard',
      false,
      new GrepNarrowing(null, [], null, aDailyNoteSpan('2026-10-19', '2026-11-19')),
    )
    const found = (yearAssumed = false) => new GrepHits([HIT], 1, 31, yearAssumed, PATH_ORDER)

    it('leads with the span and the dated notes searched, then the hits', () => {
      expect(SearchReport.ofSpanGrep(SPAN_REQUEST, PATH_ORDER, found(), SPAN)).toBe(
        `searched the 31 daily notes dated ${SPAN}\n${HIT.describe()}`,
      )
    })

    it('adds the assumed-year line where the result says the year was assumed', () => {
      expect(
        SearchReport.ofSpanGrep(SPAN_REQUEST, PATH_ORDER, found(true), SPAN).split('\n')[1],
      ).toBe(
        "These daily notes' names carry no year, so each was given the latest such day up to a " +
          'week from today. Tell the user the years were assumed.',
      )
    })

    it('says no daily notes are dated in the span when nothing was read', () => {
      const nothing = new GrepHits([], 0, 0, false, PATH_ORDER)

      expect(SearchReport.ofSpanGrep(SPAN_REQUEST, PATH_ORDER, nothing, SPAN)).toBe(
        `no daily notes are dated ${SPAN}, so nothing was read for the pattern`,
      )
    })

    it('keeps the grep miss line, with its count of notes read, when nothing matched', () => {
      const missed = new GrepHits([], 0, 31, false, PATH_ORDER)

      expect(SearchReport.ofSpanGrep(SPAN_REQUEST, PATH_ORDER, missed, SPAN)).toBe(
        SearchReport.ofGrep(SPAN_REQUEST, PATH_ORDER, missed, SPAN),
      )
    })
  })

  describe('ofGrep', () => {
    const ENTRY = '1 - Journal/Weekly/Week-46/11-14-Sat.md'
    const DATED = new SearchHit(
      ENTRY,
      new MatchTally(2),
      'walked Saltmarsh Point',
      new NoteDate(ENTRY, '2026-11-14', false),
    )
    const ASSUMED_YEAR =
      "These daily notes' names carry no year, so each was given the latest such day up to a " +
      'week from today. Tell the user the years were assumed.'

    describe('when hits are found', () => {
      it("writes a dated hit's date before the match count when excerpts are wanted", () => {
        const result = new GrepHits([DATED], 1, 1, false, PATH_ORDER)

        expect(SearchReport.ofGrep(aRequest('walk'), PATH_ORDER, result)).toBe(
          `${ENTRY} (2026-11-14, 2 matches): walked Saltmarsh Point`,
        )
      })

      it('writes the path, then its date in parentheses, when paths alone are wanted', () => {
        const result = new GrepHits([DATED], 1, 1, false, PATH_ORDER)

        expect(SearchReport.ofGrep(aRequest('walk', true), PATH_ORDER, result)).toBe(
          `${ENTRY} (2026-11-14)`,
        )
      })

      it("writes an undated hit's row as today", () => {
        const result = new GrepHits(
          [new SearchHit('Reference/Walks.md', new MatchTally(1), 'a walk')],
          1,
          1,
          false,
          PATH_ORDER,
        )

        expect(SearchReport.ofGrep(aRequest('walk'), PATH_ORDER, result)).toBe(
          'Reference/Walks.md (1 match): a walk',
        )
      })

      it('leads with the line saying the vault dates no notes when the date order is unavailable', () => {
        const result = new GrepHits([DATED], 1, 5, false, PATH_ORDER)

        expect(SearchReport.ofGrep(aRequest('walk'), DATE_ORDER, result).split('\n')[0]).toBe(
          'This vault dates no notes, because the Daily notes core plugin is off, so these are in ' +
            'path order, not by the day each records.',
        )
      })

      it('leads with the assumed-year line when a year was assumed with no span', () => {
        const result = new GrepHits([DATED], 1, 5, true, PATH_ORDER)

        expect(SearchReport.ofGrep(aRequest('walk'), PATH_ORDER, result)).toBe(
          `${ASSUMED_YEAR}\n${ENTRY} (2026-11-14, 2 matches): walked Saltmarsh Point`,
        )
      })
    })

    describe('when no note was admitted', () => {
      const nothing = new GrepHits([], 0, 0, false, PATH_ORDER)

      it('says the narrowing matched none when the request narrowed', () => {
        const narrowed = aRequest('walk', false, new GrepNarrowing('Walks/**', [], null))

        expect(SearchReport.ofGrep(narrowed, PATH_ORDER, nothing, 'Walks/**')).toBe(
          'no notes to search: Walks/** matched none, so nothing was read for the pattern',
        )
      })

      it('reports the miss rather than an empty narrowing when the request did not narrow', () => {
        expect(SearchReport.ofGrep(aRequest('walk'), PATH_ORDER, nothing)).toContain(
          'no notes contain walk.',
        )
      })
    })

    it('writes no date lines when nothing was found', () => {
      const result = new GrepHits([], 0, 5, true, PATH_ORDER)

      expect(SearchReport.ofGrep(aRequest('walk'), PATH_ORDER, result)).not.toContain(ASSUMED_YEAR)
    })

    it('writes the span line, then the assumed-year line once, then the rows, in a span', () => {
      const result = new GrepHits([DATED], 1, 31, true, PATH_ORDER)
      const span = new GrepNarrowing(null, [], null, aDailyNoteSpan('2026-11-01', '2026-11-19'))

      expect(
        SearchReport.ofSpanGrep(
          aRequest('walk', false, span),
          PATH_ORDER,
          result,
          '2026-11-01 to 2026-11-19',
        ),
      ).toBe(
        [
          'searched the 31 daily notes dated 2026-11-01 to 2026-11-19',
          ASSUMED_YEAR,
          `${ENTRY} (2026-11-14, 2 matches): walked Saltmarsh Point`,
        ].join('\n'),
      )
    })
  })
})
