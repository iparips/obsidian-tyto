import { describe, expect, it } from 'vitest'
import { ResultOrder, SortKeys } from '../models/result-order'

interface Row {
  path: string
  modified: number
  matches: number
}

const ROWS: Row[] = [
  { path: 'b.md', modified: 300, matches: 1 },
  { path: 'a.md', modified: 100, matches: 3 },
  { path: 'c.md', modified: 200, matches: 2 },
]

const ALL_KEYS: SortKeys<Row> = {
  path: (row) => row.path,
  modified: (row) => row.modified,
  matches: (row) => row.matches,
}

const PATH_ONLY: SortKeys<Row> = { path: (row) => row.path }

const pathsOf = (sort?: string, order?: string, keys: SortKeys<Row> = ALL_KEYS): string[] =>
  ResultOrder.of(sort, order)
    .sorted(ROWS, keys)
    .map((row) => row.path)

describe('ResultOrder', () => {
  describe('when nothing is asked for', () => {
    it('orders by path ascending when no field is asked for', () => {
      expect(pathsOf()).toEqual(['a.md', 'b.md', 'c.md'])
    })
  })

  describe('when a field is asked for', () => {
    it('orders by path when path is asked for', () => {
      expect(pathsOf('path')).toEqual(['a.md', 'b.md', 'c.md'])
    })

    it('orders by modified descending when modified is asked for, so newest is first', () => {
      expect(pathsOf('modified')).toEqual(['b.md', 'c.md', 'a.md'])
    })

    it('orders by matches descending when matches is asked for', () => {
      expect(pathsOf('matches')).toEqual(['a.md', 'c.md', 'b.md'])
    })
  })

  describe('when a direction is asked for', () => {
    it('orders modified ascending when ascending is asked for', () => {
      expect(pathsOf('modified', 'ascending')).toEqual(['a.md', 'c.md', 'b.md'])
    })

    it('orders path descending when descending is asked for', () => {
      expect(pathsOf('path', 'descending')).toEqual(['c.md', 'b.md', 'a.md'])
    })
  })

  describe('when the request is not recognised', () => {
    it('falls back to path when the sort field is not recognised', () => {
      expect(pathsOf('relevance')).toEqual(['a.md', 'b.md', 'c.md'])
    })

    it("falls back to the field's own default when the direction is not recognised", () => {
      expect(pathsOf('modified', 'newest')).toEqual(['b.md', 'c.md', 'a.md'])
    })
  })

  describe('when the caller offers no key for the field', () => {
    it('falls back to path when the caller supplied no key for the field', () => {
      expect(pathsOf('matches', 'ascending', PATH_ONLY)).toEqual(['a.md', 'b.md', 'c.md'])
    })
  })

  describe('when no sort is sent and the caller names a fallback', () => {
    it('orders by modified, newest first, when modified is the fallback', () => {
      expect(
        ResultOrder.of(undefined, undefined, 'modified')
          .sorted(ROWS, ALL_KEYS)
          .map((row) => row.path),
      ).toEqual(['b.md', 'c.md', 'a.md'])
    })

    it('orders by path when an unrecognised sort is sent, whatever the fallback', () => {
      expect(
        ResultOrder.of('relevance', undefined, 'modified')
          .sorted(ROWS, ALL_KEYS)
          .map((row) => row.path),
      ).toEqual(['a.md', 'b.md', 'c.md'])
    })
  })

  describe('when note_name_date is asked for', () => {
    interface DatedRow {
      path: string
      date: string | null
    }

    const DATED_KEYS: SortKeys<DatedRow> = {
      path: (row) => row.path,
      noteNameDate: (row) => row.date,
    }

    const datedPathsOf = (rows: DatedRow[], order?: string, keys = DATED_KEYS): string[] =>
      ResultOrder.of('note_name_date', order)
        .sorted(rows, keys)
        .map((row) => row.path)

    const MIXED: DatedRow[] = [
      { path: 'z-plan.md', date: null },
      { path: 'week-44.md', date: '2026-10-31' },
      { path: 'a-plan.md', date: null },
      { path: 'week-46.md', date: '2026-11-14' },
    ]

    it('puts the newest dated item first, and undated items after, in path order, with no order sent', () => {
      expect(datedPathsOf(MIXED)).toEqual(['week-46.md', 'week-44.md', 'a-plan.md', 'z-plan.md'])
    })

    it('puts the oldest dated item first when ascending is asked for, and still the undated last', () => {
      expect(datedPathsOf(MIXED, 'ascending')).toEqual([
        'week-44.md',
        'week-46.md',
        'a-plan.md',
        'z-plan.md',
      ])
    })

    it('orders two items dated the same day by path', () => {
      const sameDay: DatedRow[] = [
        { path: 'b.md', date: '2026-11-14' },
        { path: 'a.md', date: '2026-11-14' },
      ]

      expect(datedPathsOf(sameDay)).toEqual(['a.md', 'b.md'])
    })

    it('returns path order when every item is undated', () => {
      const undated: DatedRow[] = [
        { path: 'b.md', date: null },
        { path: 'a.md', date: null },
      ]

      expect(datedPathsOf(undated)).toEqual(['a.md', 'b.md'])
    })

    it('orders by path when the caller supplied no noteNameDate key, as a glob does', () => {
      expect(datedPathsOf(MIXED, 'ascending', { path: (row) => row.path })).toEqual([
        'a-plan.md',
        'week-44.md',
        'week-46.md',
        'z-plan.md',
      ])
    })
  })

  describe('ordersByNoteNameDate', () => {
    it('returns true when note_name_date is asked for', () => {
      expect(ResultOrder.of('note_name_date').ordersByNoteNameDate()).toBe(true)
    })

    it('returns false when any other field, or none, is asked for', () => {
      expect(ResultOrder.of('modified').ordersByNoteNameDate()).toBe(false)
    })
  })
})
