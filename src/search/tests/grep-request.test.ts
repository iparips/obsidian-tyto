import { describe, expect, it } from 'vitest'
import { GrepRequest } from '../models/grep-request'
import { aDailyNoteDating, aDailyNoteSpan } from '../../testUtils/builders'
import { NoteDate } from '../daily-notes/note-date'

const WEEK = '1 - Journal/Weekly/Week-35'
const FRIDAY = `${WEEK}/04-09-Fri.md`

const aRequest = (pathPattern: string | null, paths: readonly string[] = []): GrepRequest =>
  new GrepRequest('roofing', pathPattern, paths, false)

describe('GrepRequest', () => {
  describe('when neither narrowing is given', () => {
    it('admits every path when nothing narrows it', () => {
      expect(aRequest(null).admits(FRIDAY)).toBe(true)
    })

    it('narrows nothing when neither narrowing is given', () => {
      expect(aRequest(null).narrows()).toBe(false)
    })
  })

  describe('when a path pattern narrows it', () => {
    it('admits a path the pattern matches', () => {
      expect(aRequest(`${WEEK}/*.md`).admits(FRIDAY)).toBe(true)
    })

    it('refuses a path the pattern misses', () => {
      expect(aRequest('Quotes/*.md').admits(FRIDAY)).toBe(false)
    })

    it('narrows when a path pattern is given', () => {
      expect(aRequest('Quotes/*.md').narrows()).toBe(true)
    })
  })

  describe('when a paths list narrows it', () => {
    it('admits a path the list names', () => {
      expect(aRequest(null, [FRIDAY]).admits(FRIDAY)).toBe(true)
    })

    it('refuses a path the list omits', () => {
      expect(aRequest(null, ['Quotes/roofing.md']).admits(FRIDAY)).toBe(false)
    })

    it('admits every path when the list is empty, so an empty list is no filter', () => {
      expect(aRequest(null, []).admits(FRIDAY)).toBe(true)
    })

    it('narrows nothing when the list is empty', () => {
      expect(aRequest(null, []).narrows()).toBe(false)
    })
  })

  describe('when both narrowings are given', () => {
    it('admits a path both narrowings allow', () => {
      expect(aRequest(`${WEEK}/*.md`, [FRIDAY]).admits(FRIDAY)).toBe(true)
    })

    it('refuses a path the pattern allows and the list omits', () => {
      expect(aRequest(`${WEEK}/*.md`, ['Quotes/roofing.md']).admits(FRIDAY)).toBe(false)
    })

    it('refuses a path the list names and the pattern misses', () => {
      expect(aRequest('Quotes/*.md', [FRIDAY]).admits(FRIDAY)).toBe(false)
    })
  })

  describe('when a span narrows it', () => {
    const IN_SPAN = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
    const UNDATED = '1 - Journal/Weekly/Week-47/Plan.md'
    const span = aDailyNoteSpan('2026-10-19', '2026-11-19')
    const spanRequest = (pathPattern: string | null = null) =>
      new GrepRequest('roofing', pathPattern, [], false, span)
    const admittedOf = (request: GrepRequest, paths: string[]) => {
      const selection = request.selectAdmitted(paths)
      return paths.filter((path) => selection.includes(path))
    }

    it('admits only the notes dated in the span, leaving out one outside it and one undated', () => {
      expect(admittedOf(spanRequest(), [IN_SPAN, FRIDAY, UNDATED])).toEqual([IN_SPAN])
    })

    it('narrows', () => {
      expect(spanRequest().narrows()).toBe(true)
    })

    it('describes its scope as the span', () => {
      expect(spanRequest().scopeDescription()).toBe('2026-10-19 to 2026-11-19')
    })

    it('refuses a note in the span that the pattern misses', () => {
      expect(admittedOf(spanRequest('5 - Archive/**'), [IN_SPAN])).toEqual([])
    })

    it('refuses a note the pattern matches outside the span', () => {
      expect(admittedOf(spanRequest('1 - Journal/**'), [FRIDAY])).toEqual([])
    })

    it('describes its scope as the span under the pattern', () => {
      expect(spanRequest('1 - Journal/**').scopeDescription()).toBe(
        '2026-10-19 to 2026-11-19 under 1 - Journal/**',
      )
    })

    it('describes its scope as the span among the named notes', () => {
      const request = new GrepRequest('roofing', null, [IN_SPAN], false, span)

      expect(request.scopeDescription()).toBe('2026-10-19 to 2026-11-19 among 1 named notes')
    })

    it('describes a span with only to as any day up to it', () => {
      const request = new GrepRequest(
        'roofing',
        null,
        [],
        false,
        aDailyNoteSpan(undefined, '2026-11-19'),
      )

      expect(request.scopeDescription()).toBe('any day up to 2026-11-19')
    })
  })

  describe('searchesASpan', () => {
    it('answers false when no span was given', () => {
      expect(aRequest(null).searchesASpan()).toBe(false)
    })

    it('answers true when a span was given', () => {
      const request = new GrepRequest(
        'roofing',
        null,
        [],
        false,
        aDailyNoteSpan('2026-11-01', undefined),
      )

      expect(request.searchesASpan()).toBe(true)
    })
  })

  describe('selectAdmitted', () => {
    it('admits what the narrowings admit, with no year assumed, when there is no span', () => {
      const selection = aRequest(null).selectAdmitted(['Daily/11-02.md'])

      expect([selection.includes('Daily/11-02.md'), selection.yearAssumed]).toEqual([true, false])
    })

    it('says a year was assumed when an admitted note had one', () => {
      const span = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')
      const request = new GrepRequest('roofing', null, [], false, span)

      expect(request.selectAdmitted(['Daily/11-02.md']).yearAssumed).toBe(true)
    })

    describe('when a dating is given and no span', () => {
      const IN_WEEK = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
      const PLAN = '1 - Journal/Weekly/Week-47/Plan.md'
      const datedRequest = (format?: string) =>
        new GrepRequest('roofing', null, [], false, null, aDailyNoteDating(format))

      it('admits undated paths as well as dated ones', () => {
        const selection = datedRequest().selectAdmitted([IN_WEEK, PLAN])

        expect([selection.includes(IN_WEEK), selection.includes(PLAN)]).toEqual([true, true])
      })

      it('holds each dated path's date', () => {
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
      const request = new GrepRequest('roofing', null, [], false, span)

      expect(request.selectAdmitted(['Daily/11-02.md']).getDateOf('Daily/11-02.md')).toEqual(
        new NoteDate('Daily/11-02.md', '2026-11-02', true),
      )
    })

    it('holds no dates when neither a dating nor a span is given', () => {
      expect(aRequest(null).selectAdmitted(['Daily/2026-11-02.md']).getDateOf('Daily/2026-11-02.md')).toBeNull()
    })
  })

  describe('datesNotes', () => {
    it('returns true when a dating is given', () => {
      const request = new GrepRequest('roofing', null, [], false, null, aDailyNoteDating())

      expect(request.datesNotes()).toBe(true)
    })

    it('returns false when none is given', () => {
      expect(aRequest(null).datesNotes()).toBe(false)
    })
  })
})
