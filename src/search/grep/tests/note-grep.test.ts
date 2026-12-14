import { beforeEach, describe, expect, it } from 'vitest'
import { NoteGrep } from '../note-grep'
import { GrepRequest } from '../grep-request'
import { GrepNarrowing } from '../grep-narrowing'
import { GrepHits } from '../grep-hits'
import { ResultOrder } from '../../models/result-order'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import { Attempt } from '../../../shared/models/outcome'
import { aDailyNoteDating, aDailyNoteSpan } from '../../../testUtils/builders'
import { NoteDate } from '../../daily-notes/note-date'

const QUOTE = 'Quotes/roofing.md'
const JOURNAL = '1 - Journal/Weekly/Week-35/04-09-Fri.md'

const valueOf = (outcome: Attempt<GrepHits>): GrepHits => {
  if (outcome.hasFailed()) throw new Error(outcome.message)
  return outcome.value
}

describe('NoteGrep', () => {
  let vault: FakeVault

  beforeEach(() => {
    vault = new FakeVault()
      .withNote(QUOTE, 'the roofing quote came to 12k', 100)
      .withNote(JOURNAL, 'called the roofing people, then the roofing supplier', 200)
      .withNote('Lists/shopping.md', 'milk and bread', 300)
  })

  const grepOf = () => new NoteGrep(vault.asVault())

  const find = (request: GrepRequest, sort?: string, order?: string) =>
    grepOf().find(request, ResultOrder.of(sort, order))

  const aRequest = (
    pattern: string,
    pathPattern: string | null = null,
    paths: readonly string[] = [],
    pathsOnly = false,
  ) => new GrepRequest(pattern, new GrepNarrowing(pathPattern, paths, null), pathsOnly)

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

      expect(result.readNothing).toBe(true)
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

    it('says the narrowing admitted notes, so an absent text reads apart from a wrong scope', async () => {
      const result = valueOf(await find(aRequest('plumbing')))

      expect(result.readNothing).toBe(false)
    })

    it('counts the notes it read, so the miss can say what it searched', async () => {
      const result = valueOf(await find(aRequest('plumbing')))

      expect(result.notesSearched).toBe(3)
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

  describe('when a span is given', () => {
    const CURRENT = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
    const ARCHIVED = '5 - Archive/2026/Journal/Q4-oct-nov-dec/Week-44/10-27-Tue.md'
    const SEPTEMBER = '5 - Archive/2026/Journal/Q3/Week-38/09-15-Tue.md'
    const PLAN = '1 - Journal/Weekly/Week-47/Plan.md'
    const span = aDailyNoteSpan('2026-10-19', '2026-11-19')

    beforeEach(() => {
      vault
        .withNote(CURRENT, 'a hard week')
        .withNote(ARCHIVED, 'hard going')
        .withNote(SEPTEMBER, 'hard')
        .withNote(PLAN, 'hard plan')
    })

    it('reads only the notes dated in the span, from the journal and the archive', async () => {
      await find(new GrepRequest('hard', new GrepNarrowing(null, [], null, span), false))

      expect(vault.reads.sort()).toEqual([CURRENT, ARCHIVED].sort())
    })

    it('says it read nothing when no note is dated in the span', async () => {
      const empty = aDailyNoteSpan('2026-01-01', '2026-01-31')

      const result = valueOf(
        await find(new GrepRequest('hard', new GrepNarrowing(null, [], null, empty), false)),
      )

      expect(result.readNothing).toBe(true)
    })
  })

  describe('when more notes match than the cap, with a span', () => {
    beforeEach(() => {
      Array.from({ length: 31 }).forEach((_, index) =>
        vault.withNote(`Daily/2026-10-${String(index + 1).padStart(2, '0')}.md`, 'roofing'),
      )
    })

    const spanRequest = (pathsOnly = false) =>
      new GrepRequest(
        'roofing',
        new GrepNarrowing(null, [], null, aDailyNoteSpan('2026-09-01', '2026-11-19')),
        pathsOnly,
      )

    it('caps the results at thirty', async () => {
      const result = valueOf(await find(spanRequest()))

      expect(result.hits).toHaveLength(30)
    })

    it('says the cap trimmed them past thirty', async () => {
      const result = valueOf(await find(spanRequest()))

      expect([result.total, result.wasTrimmed()]).toEqual([31, true])
    })

    it('caps paths alone at fifty', async () => {
      const result = valueOf(await find(spanRequest(true)))

      expect(result.hits).toHaveLength(31)
    })
  })

  describe('when the format names neither year nor weekday', () => {
    it('marks the result year as assumed', async () => {
      vault.withNote('Daily/11-02.md', 'roofing')
      const span = aDailyNoteSpan('2026-11-01', undefined, 'MM-DD')

      const result = valueOf(
        await find(new GrepRequest('roofing', new GrepNarrowing(null, [], null, span), false)),
      )

      expect(result.yearAssumed).toBe(true)
    })
  })

  describe('when the format names a weekday', () => {
    it('leaves the result year unmarked', async () => {
      vault.withNote('1 - Journal/Weekly/Week-47/11-18-Wed.md', 'roofing')
      const span = aDailyNoteSpan('2026-11-01', undefined)

      const result = valueOf(
        await find(new GrepRequest('roofing', new GrepNarrowing(null, [], null, span), false)),
      )

      expect(result.yearAssumed).toBe(false)
    })
  })

  describe('when the request carries a dating', () => {
    const WEDNESDAY = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
    const datedRequest = (format?: string) =>
      new GrepRequest('roofing', new GrepNarrowing(null, [], null), false, aDailyNoteDating(format))

    it('gives each dated hit its date', async () => {
      vault.withNote(WEDNESDAY, 'roofing')

      const result = valueOf(await find(datedRequest()))

      expect(result.hits.find((hit) => hit.path === WEDNESDAY)?.date).toEqual(
        new NoteDate(WEDNESDAY, '2026-11-18', false),
      )
    })

    it('gives an undated hit no date', async () => {
      const result = valueOf(await find(datedRequest()))

      expect(result.hits.find((hit) => hit.path === QUOTE)?.date).toBeNull()
    })

    describe('when sorted by note_name_date', () => {
      const OLDER = '1 - Journal/Weekly/Week-46/11-14-Sat.md'

      it('returns the newest dated hit first, then undated hits after the dated ones', async () => {
        vault.withNote(OLDER, 'roofing').withNote(WEDNESDAY, 'roofing')

        const result = valueOf(await find(datedRequest(), 'note_name_date'))

        expect(result.hits.map((hit) => hit.path)).toEqual([WEDNESDAY, OLDER, JOURNAL, QUOTE])
      })

      it('caps after sorting, so the newest survive the cap', async () => {
        Array.from({ length: 10 }, (_unused, index) =>
          vault.withNote(`Archive/roofing-${index}.md`, 'roofing'),
        )
        vault.withNote(WEDNESDAY, 'roofing')

        const result = valueOf(await find(datedRequest(), 'note_name_date'))

        expect(result.hits[0].path).toBe(WEDNESDAY)
      })
    })

    describe('when the format names neither year nor weekday', () => {
      it('marks the year assumed where a hit shown carries an assumed year', async () => {
        vault.withNote('Daily/11-02.md', 'roofing')

        const result = valueOf(await find(datedRequest('MM-DD')))

        expect(result.yearAssumed).toBe(true)
      })

      it('leaves the year unmarked where no hit is dated', async () => {
        vault.withNote('Daily/11-02.md', 'milk')

        const result = valueOf(await find(datedRequest('MM-DD')))

        expect(result.yearAssumed).toBe(false)
      })
    })
  })

  describe('when the request carries no dating', () => {
    it('returns hits in path order and marks the date order unavailable, sorted by note_name_date', async () => {
      const result = valueOf(await find(aRequest('roofing'), 'note_name_date'))

      expect([result.hits.map((hit) => hit.path), result.dateOrderUnavailable]).toEqual([
        [JOURNAL, QUOTE],
        true,
      ])
    })

    it('leaves the date order available when sorted by modified', async () => {
      const result = valueOf(await find(aRequest('roofing'), 'modified'))

      expect(result.dateOrderUnavailable).toBe(false)
    })
  })

  describe('when an exclusion is given', () => {
    const excluding = (glob: string) =>
      new GrepRequest('roofing', new GrepNarrowing(null, [], glob), false)

    it('leaves excluded notes out of the total', async () => {
      const result = valueOf(await find(excluding('Quotes/**')))

      expect(result.total).toBe(1)
    })

    it('leaves excluded notes out of the notes searched', async () => {
      const result = valueOf(await find(excluding('Quotes/**')))

      expect(result.notesSearched).toBe(2)
    })

    it('returns readNothing when it excludes every admitted note', async () => {
      const result = valueOf(await find(excluding('**')))

      expect(result.readNothing).toBe(true)
    })
  })
})
