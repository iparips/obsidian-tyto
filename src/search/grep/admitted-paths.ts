import { NoteDate } from '../daily-notes/note-date'

// The paths a grep will read, and whether any was a daily note whose year was assumed,
// worked out together so each path is dated once.
export class AdmittedPaths {
  private readonly admitted: ReadonlySet<string>
  private readonly datesByPath: ReadonlyMap<string, NoteDate>

  constructor(
    paths: readonly string[],
    readonly yearAssumed: boolean = false,
    dates: readonly NoteDate[] = [],
  ) {
    this.admitted = new Set(paths)
    this.datesByPath = new Map(dates.map((date) => [date.path, date]))
  }

  includes(path: string): boolean {
    return this.admitted.has(path)
  }

  // Null for an undated path, and for any path where the grep dated nothing.
  getDateOf(path: string): NoteDate | null {
    return this.datesByPath.get(path) ?? null
  }
}
