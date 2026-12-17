import { beforeEach, describe, expect, it } from 'vitest'
import { GrepRequest } from '../grep-request'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import {
  QUOTE,
  JOURNAL,
  aGrepVault,
  aRequest,
  findIn,
  valueOf,
} from '../../../testUtils/search/note-grep-fixtures'

describe('NoteGrep', () => {
  let vault: FakeVault

  beforeEach(() => {
    vault = aGrepVault()
  })

  const find = (request: GrepRequest, sort?: string, order?: string) =>
    findIn(vault, request, sort, order)

  describe('when notes match the expression', () => {
    it('returns the notes whose contents match the expression', async () => {
      const result = valueOf(await find(aRequest('roofing')))

      expect(result.hits.map((hit) => hit.path)).toEqual([JOURNAL, QUOTE])
    })

    it('returns an excerpt around the match when excerpts are wanted', async () => {
      const result = valueOf(await find(aRequest('12k')))

      expect(result.hits[0].excerpt).toBe('the roofing quote came to 12k')
    })

    it('counts every match in a note, not only the first', async () => {
      const result = valueOf(await find(aRequest('roofing')))

      expect(result.hits.find((hit) => hit.path === JOURNAL)?.tally.count).toBe(2)
    })

    it('matches whatever the case, so an upper-case pattern finds lower-case prose', async () => {
      const result = valueOf(await find(aRequest('Roofing')))

      expect(result.hits.map((hit) => hit.path)).toEqual([JOURNAL, QUOTE])
    })

    it('orders by match count when matches is asked for', async () => {
      const result = valueOf(await find(aRequest('roofing'), 'matches'))

      expect(result.hits.map((hit) => hit.path)).toEqual([JOURNAL, QUOTE])
    })

    it('orders by modification time when modified is asked for', async () => {
      const result = valueOf(await find(aRequest('roofing'), 'modified'))

      expect(result.hits.map((hit) => hit.path)).toEqual([JOURNAL, QUOTE])
    })
  })

  describe('when the match crosses a line break', () => {
    beforeEach(() => {
      vault.withNote('Prose/wrapped.md', 'the roofing\nquote arrived')
    })

    it('matches across a line break, since prose wraps and a sentence is one match', async () => {
      const result = valueOf(await find(aRequest('roofing\\s+quote', 'Prose/*.md')))

      expect(result.hits.map((hit) => hit.path)).toEqual(['Prose/wrapped.md'])
    })
  })

  describe('when a note holds more matches than its excerpt shows', () => {
    const MIXED = 'Journal/mixed.md'

    beforeEach(() => {
      vault.withNote(MIXED, `grateful ${'x'.repeat(400)} grateful`, 400)
    })

    it('carries one match outside the excerpt on its hit', async () => {
      const result = valueOf(await find(aRequest('grateful')))

      expect(result.hits[0].tally.outsideExcerpt).toBe(1)
    })

    it('carries none outside for a paths_only grep', async () => {
      const result = valueOf(await find(aRequest('grateful', null, [], true)))

      expect(result.hits[0].tally.outsideExcerpt).toBe(0)
    })
  })

  describe('when a note holds its matches within its excerpt', () => {
    it('carries none outside', async () => {
      const result = valueOf(await find(aRequest('roofing')))

      expect(result.hits.find((hit) => hit.path === JOURNAL)?.tally.outsideExcerpt).toBe(0)
    })
  })

  describe('when paths alone are asked for', () => {
    it('returns no excerpt when paths alone are asked for', async () => {
      const result = valueOf(await find(aRequest('roofing', null, [], true)))

      expect(result.hits[0].excerpt).toBe('')
    })

    it('still returns the matching paths when paths alone are asked for', async () => {
      const result = valueOf(await find(aRequest('roofing', null, [], true)))

      expect(result.hits.map((hit) => hit.path)).toEqual([JOURNAL, QUOTE])
    })
  })

  describe('when a narrowing is given', () => {
    it('reads only the notes the path pattern admits, so narrowing costs no read', async () => {
      await find(aRequest('roofing', 'Quotes/*.md'))

      expect(vault.reads).toEqual([QUOTE])
    })

    it('reads only the notes the paths list names, when a list is given', async () => {
      await find(aRequest('roofing', null, [QUOTE]))

      expect(vault.reads).toEqual([QUOTE])
    })

    it('reads the notes both narrowings admit, when both are given', async () => {
      await find(aRequest('roofing', '**/*.md', [QUOTE]))

      expect(vault.reads).toEqual([QUOTE])
    })

    it('reads every note when neither narrowing is given', async () => {
      await find(aRequest('roofing'))

      expect(vault.reads).toHaveLength(3)
    })

    it('reads every note when the paths list is empty, so an empty list is no filter', async () => {
      await find(aRequest('roofing', null, []))

      expect(vault.reads).toHaveLength(3)
    })

    it('ignores a listed path with no note behind it, rather than failing', async () => {
      const result = valueOf(await find(aRequest('roofing', null, [QUOTE, 'Gone/away.md'])))

      expect(result.hits.map((hit) => hit.path)).toEqual([QUOTE])
    })
  })

  describe('when the narrowing admits no note', () => {
    it('says the narrowing admitted nothing, distinctly from finding no match', async () => {
      const result = valueOf(await find(aRequest('roofing', 'Nowhere/*.md')))

      expect(result.notesAdmitted).toBe(0)
    })

    it('returns no hit when the narrowing admitted nothing', async () => {
      const result = valueOf(await find(aRequest('roofing', 'Nowhere/*.md')))

      expect(result.hits).toEqual([])
    })

    it('reads no note when the narrowing admitted nothing', async () => {
      await find(aRequest('roofing', 'Nowhere/*.md'))

      expect(vault.reads).toEqual([])
    })
  })

  describe('when the expression matches nothing', () => {
    it('returns an empty result when the expression matches nothing', async () => {
      const result = valueOf(await find(aRequest('plumbing')))

      expect(result.hits).toEqual([])
    })

    it('counts the notes it read, so the miss can say what it searched', async () => {
      const result = valueOf(await find(aRequest('plumbing')))

      expect(result.notesAdmitted).toBe(3)
    })
  })

  describe('when the expression is invalid', () => {
    it('refuses an invalid expression by saying so, rather than failing the turn', async () => {
      const outcome = await find(aRequest('roofing('))

      expect(outcome.hasFailed()).toBe(true)
    })

    it('names the expression when it refuses an invalid one', async () => {
      const outcome = await find(aRequest('roofing('))

      expect(outcome.hasFailed() && outcome.message).toBe(
        'roofing( is not a valid regular expression',
      )
    })
  })

  describe('when the expression is invalid and its shape is refused too', () => {
    it('refuses an invalid expression that also repeats a group as invalid', async () => {
      const outcome = await find(aRequest('(a)+('))

      expect(outcome.hasFailed() && outcome.message).toBe('(a)+( is not a valid regular expression')
    })
  })

  // Each input is sized so today's RegExp takes several seconds, not hours, should the check regress.
  describe('when the expression would backtrack catastrophically', () => {
    const measureMillisecondsToFind = async (pattern: string): Promise<number> => {
      const started = performance.now()
      await find(aRequest(pattern, 'Slow/*.md'))
      return performance.now() - started
    }

    it('refuses repeats whose choices multiply past the limit, in under a second', async () => {
      vault.withNote('Slow/transcript.md', 'one two '.repeat(150))

      expect(await measureMillisecondsToFind('.*\\s.*\\s.*dentist')).toBeLessThan(1000)
    })

    it('refuses a repeated group, in under a second', async () => {
      vault.withNote('Slow/words.md', `${'word '.repeat(8)}!`)

      expect(await measureMillisecondsToFind('(\\w+\\s?)+$')).toBeLessThan(1000)
    })

    it('gives the refusal as the reason', async () => {
      const outcome = await find(aRequest('(\\w+\\s?)+$'))

      expect(outcome.hasFailed() && outcome.message).toContain('(\\w+\\s?)+$ repeats a group')
    })
  })

  describe('when the expression holds one range under the limit', () => {
    it('finds the notes it matches', async () => {
      vault.withNote('Health/visit.md', 'booked the dentist for Tuesday')

      const result = valueOf(await find(aRequest('.{0,20}dentist', 'Health/*.md')))

      expect(result.hits.map((hit) => hit.path)).toEqual(['Health/visit.md'])
    })
  })

  describe('when more notes match than the cap', () => {
    beforeEach(() => {
      Array.from({ length: 15 }).forEach((_, index) =>
        vault.withNote(`Many/note-${String(index).padStart(3, '0')}.md`, 'roofing'),
      )
    })

    it('caps the results at ten when excerpts are wanted', async () => {
      const result = valueOf(await find(aRequest('roofing', 'Many/*.md')))

      expect(result.hits).toHaveLength(10)
    })

    it('counts every match as the total when the cap trimmed the rows', async () => {
      const result = valueOf(await find(aRequest('roofing', 'Many/*.md')))

      expect(result.total).toBe(15)
    })

    it('says the cap trimmed the results when it did', async () => {
      const result = valueOf(await find(aRequest('roofing', 'Many/*.md')))

      expect(result.wasTrimmed()).toBe(true)
    })

    it('caps the results at fifty when paths alone are asked for', async () => {
      const result = valueOf(await find(aRequest('roofing', 'Many/*.md', [], true)))

      expect(result.hits).toHaveLength(15)
    })
  })
})
