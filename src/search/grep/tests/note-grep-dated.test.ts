import { beforeEach, describe, expect, it } from 'vitest'
import { GrepRequest } from '../grep-request'
import { ResultOrder } from '../../models/result-order'
import { GrepNarrowing } from '../grep-narrowing'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import { aDailyNoteDating, aDailyNoteSpan } from '../../../testUtils/builders'
import { NoteDate } from '../../daily-notes/note-date'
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

      expect(result.notesAdmitted).toBe(0)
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
    it('returns hits in path order and says path order applied, sorted by note_name_date', async () => {
      const result = valueOf(await find(aRequest('roofing'), 'note_name_date'))

      expect([result.hits.map((hit) => hit.path), result.appliedOrder]).toEqual([
        [JOURNAL, QUOTE],
        ResultOrder.of('path'),
      ])
    })

    it('applies the requested order when sorted by modified', async () => {
      const result = valueOf(await find(aRequest('roofing'), 'modified'))

      expect(result.appliedOrder).toEqual(ResultOrder.of('modified'))
    })
  })

  describe('when an exclusion is given', () => {
    const excluding = (glob: string) =>
      new GrepRequest('roofing', new GrepNarrowing(null, [], glob), false)

    it('leaves excluded notes out of the total', async () => {
      const result = valueOf(await find(excluding('Quotes/**')))

      expect(result.total).toBe(1)
    })

    it('leaves excluded notes out of the notes admitted', async () => {
      const result = valueOf(await find(excluding('Quotes/**')))

      expect(result.notesAdmitted).toBe(2)
    })

    it('admits no note when it excludes every one', async () => {
      const result = valueOf(await find(excluding('**')))

      expect(result.notesAdmitted).toBe(0)
    })
  })
})
