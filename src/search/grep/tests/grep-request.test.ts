import { describe, expect, it } from 'vitest'
import { GrepRequest } from '../grep-request'
import { GrepNarrowing } from '../grep-narrowing'
import { aDailyNoteDating, aDailyNoteSpan } from '../../../testUtils/builders'
import { NoteDate } from '../../daily-notes/note-date'

const WEEK = '1 - Journal/Weekly/Week-35'
const FRIDAY = `${WEEK}/04-09-Fri.md`

const aRequest = (): GrepRequest =>
  new GrepRequest('roofing', new GrepNarrowing(null, [], null), false)

describe('GrepRequest', () => {
  describe('selectAdmitted', () => {
    it('admits what the narrowings admit, with no year assumed, when there is no span', () => {
      const selection = aRequest().selectAdmitted(['Daily/11-02.md'])

      expect([selection.includes('Daily/11-02.md'), selection.yearAssumed]).toEqual([true, false])
    })

    it('says a year was assumed when an admitted note had one', () => {
      const span = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')
      const request = new GrepRequest('roofing', new GrepNarrowing(null, [], null, span), false)

      expect(request.selectAdmitted(['Daily/11-02.md']).yearAssumed).toBe(true)
    })

    describe('when a dating is given and no span', () => {
      const IN_WEEK = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
      const PLAN = '1 - Journal/Weekly/Week-47/Plan.md'
      const datedRequest = (format?: string) =>
        new GrepRequest(
          'roofing',
          new GrepNarrowing(null, [], null),
          false,
          aDailyNoteDating(format),
        )

      it('admits undated paths as well as dated ones', () => {
        const selection = datedRequest().selectAdmitted([IN_WEEK, PLAN])

        expect([selection.includes(IN_WEEK), selection.includes(PLAN)]).toEqual([true, true])
      })

      it("holds each dated path's date", () => {
        expect(datedRequest().selectAdmitted([IN_WEEK]).getDateOf(IN_WEEK)).toEqual(
          new NoteDate(IN_WEEK, '2026-11-18', false),
        )
      })

      it('reports no assumed year, whatever the dates carry', () => {
        expect(datedRequest('MM-DD').selectAdmitted(['Daily/11-02.md']).yearAssumed).toBe(false)
      })
    })

    it('holds the dates the span admitted when a span is given', () => {
      const span = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')
      const request = new GrepRequest('roofing', new GrepNarrowing(null, [], null, span), false)

      expect(request.selectAdmitted(['Daily/11-02.md']).getDateOf('Daily/11-02.md')).toEqual(
        new NoteDate('Daily/11-02.md', '2026-11-02', true),
      )
    })

    it('holds no dates when neither a dating nor a span is given', () => {
      expect(
        aRequest().selectAdmitted(['Daily/2026-11-02.md']).getDateOf('Daily/2026-11-02.md'),
      ).toBeNull()
    })

    describe('when a span narrows it', () => {
      const IN_SPAN = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
      const UNDATED = '1 - Journal/Weekly/Week-47/Plan.md'
      const span = aDailyNoteSpan('2026-10-19', '2026-11-19')
      const spanRequest = (pathPattern: string | null = null) =>
        new GrepRequest('roofing', new GrepNarrowing(pathPattern, [], null, span), false)
      const admittedOf = (request: GrepRequest, paths: string[]) => {
        const selection = request.selectAdmitted(paths)
        return paths.filter((path) => selection.includes(path))
      }

      it('admits only the notes dated in the span, leaving out one outside it and one undated', () => {
        expect(admittedOf(spanRequest(), [IN_SPAN, FRIDAY, UNDATED])).toEqual([IN_SPAN])
      })

      it('refuses a note in the span that the pattern misses', () => {
        expect(admittedOf(spanRequest('5 - Archive/**'), [IN_SPAN])).toEqual([])
      })

      it('refuses a note the pattern matches outside the span', () => {
        expect(admittedOf(spanRequest('1 - Journal/**'), [FRIDAY])).toEqual([])
      })
    })

    describe('when an exclusion is given', () => {
      const META = '0 - Meta/Specs/2026-11-18 walk tags.md'

      it('leaves an excluded daily note out of the span', () => {
        const span = aDailyNoteSpan('2026-11-01', '2026-11-19')
        const request = new GrepRequest(
          'roofing',
          new GrepNarrowing(null, [], '0 - Meta/**', span),
          false,
        )

        expect(request.selectAdmitted([META]).includes(META)).toBe(false)
      })
    })
  })

  describe('datesNotes', () => {
    it('returns true when a dating is given', () => {
      const request = new GrepRequest(
        'roofing',
        new GrepNarrowing(null, [], null),
        false,
        aDailyNoteDating(),
      )

      expect(request.datesNotes()).toBe(true)
    })

    it('returns false when none is given', () => {
      expect(aRequest().datesNotes()).toBe(false)
    })
  })
})
