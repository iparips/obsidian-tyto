import { describe, expect, it } from 'vitest'
import { GrepNarrowing } from '../grep-narrowing'
import { aDailyNoteSpan } from '../../../testUtils/builders'
import { DailyNoteSpan } from '../../daily-notes/daily-note-span'

const WEEK = '1 - Journal/Weekly/Week-35'
const FRIDAY = `${WEEK}/04-09-Fri.md`

const aNarrowing = (pathPattern: string | null, paths: readonly string[] = []): GrepNarrowing =>
  new GrepNarrowing(pathPattern, paths, null)

describe('GrepNarrowing', () => {
  describe('when neither narrowing is given', () => {
    it('admits every path when nothing narrows it', () => {
      expect(aNarrowing(null).admits(FRIDAY)).toBe(true)
    })

    it('narrows nothing when neither narrowing is given', () => {
      expect(aNarrowing(null).narrows()).toBe(false)
    })
  })

  describe('when a path pattern narrows it', () => {
    it('admits a path the pattern matches', () => {
      expect(aNarrowing(`${WEEK}/*.md`).admits(FRIDAY)).toBe(true)
    })

    it('refuses a path the pattern misses', () => {
      expect(aNarrowing('Quotes/*.md').admits(FRIDAY)).toBe(false)
    })

    it('narrows when a path pattern is given', () => {
      expect(aNarrowing('Quotes/*.md').narrows()).toBe(true)
    })
  })

  describe('when a paths list narrows it', () => {
    it('admits a path the list names', () => {
      expect(aNarrowing(null, [FRIDAY]).admits(FRIDAY)).toBe(true)
    })

    it('refuses a path the list omits', () => {
      expect(aNarrowing(null, ['Quotes/roofing.md']).admits(FRIDAY)).toBe(false)
    })

    it('admits every path when the list is empty, so an empty list is no filter', () => {
      expect(aNarrowing(null, []).admits(FRIDAY)).toBe(true)
    })

    it('narrows nothing when the list is empty', () => {
      expect(aNarrowing(null, []).narrows()).toBe(false)
    })
  })

  describe('when both narrowings are given', () => {
    it('admits a path both narrowings allow', () => {
      expect(aNarrowing(`${WEEK}/*.md`, [FRIDAY]).admits(FRIDAY)).toBe(true)
    })

    it('refuses a path the pattern allows and the list omits', () => {
      expect(aNarrowing(`${WEEK}/*.md`, ['Quotes/roofing.md']).admits(FRIDAY)).toBe(false)
    })

    it('refuses a path the list names and the pattern misses', () => {
      expect(aNarrowing('Quotes/*.md', [FRIDAY]).admits(FRIDAY)).toBe(false)
    })
  })

  describe('when a span narrows it', () => {
    const IN_SPAN = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
    const span = aDailyNoteSpan('2026-10-19', '2026-11-19')
    const spanNarrowing = (pathPattern: string | null = null) =>
      new GrepNarrowing(pathPattern, [], null, span)

    it('narrows', () => {
      expect(spanNarrowing().narrows()).toBe(true)
    })

    it('describes its scope as the span', () => {
      expect(spanNarrowing().describe()).toBe('2026-10-19 to 2026-11-19')
    })

    it('describes its scope as the span under the pattern', () => {
      expect(spanNarrowing('1 - Journal/**').describe()).toBe(
        '2026-10-19 to 2026-11-19 under 1 - Journal/**',
      )
    })

    it('describes its scope as the span among the named notes', () => {
      const narrowing = new GrepNarrowing(null, [IN_SPAN], null, span)

      expect(narrowing.describe()).toBe('2026-10-19 to 2026-11-19 among 1 named notes')
    })

    it('describes a span with only to as any day up to it', () => {
      const narrowing = new GrepNarrowing(null, [], null, aDailyNoteSpan(undefined, '2026-11-19'))

      expect(narrowing.describe()).toBe('any day up to 2026-11-19')
    })
  })

  describe('when an exclusion is given', () => {
    const META = '0 - Meta/Specs/2026-11-18 walk tags.md'
    const excluding = (pathPattern: string | null = null, span: DailyNoteSpan | null = null) =>
      new GrepNarrowing(pathPattern, [], '0 - Meta/**', span)

    it('refuses a path under the excluded folder', () => {
      expect(excluding().admits(META)).toBe(false)
    })

    it('admits a path outside the excluded folder', () => {
      expect(excluding().admits(FRIDAY)).toBe(true)
    })

    it('admits only what the pattern admits and the exclusion does not, with a path pattern as well', () => {
      const narrowing = excluding('**/*.md')

      expect([
        narrowing.admits(FRIDAY),
        narrowing.admits(META),
        narrowing.admits('Quotes/a.txt'),
      ]).toEqual([true, false, false])
    })

    it('excludes nothing when the exclusion will not compile', () => {
      const narrowing = new GrepNarrowing(null, [], 'x'.repeat(70000))

      expect(narrowing.admits(META)).toBe(true)
    })

    it('narrows when the exclusion is the only narrowing', () => {
      expect(excluding().narrows()).toBe(true)
    })

    it('names the whole vault excluding the glob when nothing else narrows', () => {
      expect(excluding().describe()).toBe('the whole vault excluding 0 - Meta/**')
    })

    it('names the pattern, then excluding the glob, with a path pattern', () => {
      expect(excluding('1 - Journal/**').describe()).toBe('1 - Journal/** excluding 0 - Meta/**')
    })

    it('names the span, then excluding the glob, within a span', () => {
      expect(excluding(null, aDailyNoteSpan('2026-10-19', '2026-11-19')).describe()).toBe(
        '2026-10-19 to 2026-11-19 excluding 0 - Meta/**',
      )
    })
  })

  describe('searchesASpan', () => {
    it('answers false when no span was given', () => {
      expect(aNarrowing(null).searchesASpan()).toBe(false)
    })

    it('answers true when a span was given', () => {
      const narrowing = new GrepNarrowing(null, [], null, aDailyNoteSpan('2026-11-01', undefined))

      expect(narrowing.searchesASpan()).toBe(true)
    })
  })
})
