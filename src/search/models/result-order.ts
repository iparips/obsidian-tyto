// Every field a caller can offer. modified and matches are optional, so a glob
// declares no match count and a caller that omits a key the order asks for
// falls back to path.
export interface SortKeys<T> {
  path: (item: T) => string
  modified?: (item: T) => number
  matches?: (item: T) => number
  // Null for an undated item, which sorts after every dated one in either direction.
  noteNameDate?: (item: T) => string | null
}

export type SortField = 'path' | 'modified' | 'matches' | 'note_name_date'

const ASCENDING_BY_DEFAULT: SortField[] = ['path']

// A value, so both searchers sort through one comparator rather than each
// growing a switch. The direction defaults per field: ascending is right for a
// path and wrong for a date (FR12).
export class ResultOrder {
  private constructor(
    private readonly field: SortField,
    private readonly ascending: boolean,
  ) {}

  // fieldWhenUnsent applies only where no sort was sent; an unrecognised one still falls back to path.
  static of(sort?: string, order?: string, fieldWhenUnsent: SortField = 'path'): ResultOrder {
    const field = sort === undefined ? fieldWhenUnsent : ResultOrder.fieldOf(sort)
    return new ResultOrder(field, ResultOrder.ascendingOf(field, order))
  }

  // An unrecognised field falls back to path: the field is the model's, the set
  // is small, and a turn should not end because it asked for an ordering that
  // does not exist.
  private static fieldOf(sort?: string): SortField {
    if (sort === 'modified' || sort === 'matches' || sort === 'note_name_date') return sort
    return 'path'
  }

  private static ascendingOf(field: SortField, order?: string): boolean {
    if (order === 'ascending') return true
    if (order === 'descending') return false
    return ASCENDING_BY_DEFAULT.includes(field)
  }

  // The caller supplies one key per field it supports, and the value picks the
  // one its field names. A searcher therefore states what it can sort by
  // without branching on which was asked for.
  sorted<T>(items: readonly T[], keys: SortKeys<T>): T[] {
    if (this.ordersByNoteNameDate() && keys.noteNameDate)
      return this.sortedByDate(items, keys.noteNameDate, keys.path)
    const compare = this.comparatorOf(keys)
    return [...items].sort((left, right) =>
      this.ascending ? compare(left, right) : -compare(left, right),
    )
  }

  // A field the caller supplied no key for falls back to path, which is how
  // matches stays grep's alone without ResultOrder knowing who called it.
  private comparatorOf<T>(keys: SortKeys<T>): (left: T, right: T) => number {
    const numeric =
      this.field === 'path' || this.field === 'note_name_date' ? undefined : keys[this.field]
    if (!numeric) return (left, right) => keys.path(left).localeCompare(keys.path(right))
    return (left, right) => numeric(left) - numeric(right)
  }

  ordersByNoteNameDate(): boolean {
    return this.field === 'note_name_date'
  }

  // Undated items follow every dated one whichever the direction, since a note that records no
  // day is not older than one that does. Ties, and the undated, read in path order.
  private sortedByDate<T>(
    items: readonly T[],
    dateOfFn: (item: T) => string | null,
    pathOfFn: (item: T) => string,
  ): T[] {
    const byPath = (left: T, right: T) => pathOfFn(left).localeCompare(pathOfFn(right))
    const direction = this.ascending ? 1 : -1
    const byDate = (left: T, right: T) =>
      direction * (dateOfFn(left) as string).localeCompare(dateOfFn(right) as string) ||
      byPath(left, right)
    const dated = items.filter((item) => dateOfFn(item) !== null).sort(byDate)
    const undated = items.filter((item) => dateOfFn(item) === null).sort(byPath)
    return [...dated, ...undated]
  }
}
