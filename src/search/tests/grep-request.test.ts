import { describe, expect, it } from 'vitest'
import { GrepRequest } from '../models/grep-request'
import { aDailyNoteSpan } from '../../testUtils/builders'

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
    const span = aDailyNoteSpan('2026-10-19', '2026-11-19')
    const spanRequest = (pathPattern: string | null = null) =>
      new GrepRequest('roofing', pathPattern, [], false, span)

    it('admits a note dated in the span', () => {
      expect(spanRequest().admits(IN_SPAN)).toBe(true)
    })

    it('refuses a note dated outside it', () => {
      expect(spanRequest().admits(FRIDAY)).toBe(false)
    })

    it('refuses an undated note', () => {
      expect(spanRequest().admits('1 - Journal/Weekly/Week-47/Plan.md')).toBe(false)
    })

    it('narrows', () => {
      expect(spanRequest().narrows()).toBe(true)
    })

    it('describes its scope as the span', () => {
      expect(spanRequest().scopeDescription()).toBe('2026-10-19 to 2026-11-19')
    })

    it('refuses a note in the span that the pattern misses', () => {
      expect(spanRequest('5 - Archive/**').admits(IN_SPAN)).toBe(false)
    })

    it('refuses a note the pattern matches outside the span', () => {
      expect(spanRequest('1 - Journal/**').admits(FRIDAY)).toBe(false)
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

  describe('isYearAssumedFor', () => {
    it('says no year was assumed when there is no span', () => {
      expect(aRequest(null).isYearAssumedFor(['Daily/11-02.md'])).toBe(false)
    })

    it('passes the span answer through when there is one', () => {
      const span = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')
      const request = new GrepRequest('roofing', null, [], false, span)

      expect(request.isYearAssumedFor(['Daily/11-02.md'])).toBe(true)
    })
  })
})
