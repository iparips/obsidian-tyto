import { Attempt, Outcomes } from '../../shared/models/outcome'
import { DailyNoteFormat } from './daily-note-format'
import { NoteDate } from './note-date'
import { ObsidianMoment } from './obsidian-moment'

const ISO_SHAPE = /^\d{4}-\d{2}-\d{2}$/
const NO_DATED_NOTES =
  'This vault dates no notes, because the Daily notes core plugin is off, so from and to ' +
  'cannot be applied. Search with path_pattern instead.'

// The from and to of a grep: the daily notes dated within them, both days included.
export class DailyNoteSpan {
  private constructor(
    readonly from: string | null,
    readonly to: string,
    private readonly format: DailyNoteFormat,
    private readonly today: Date,
  ) {}

  // Success(null) when neither value was sent, whatever the format.
  static of(
    from: string | undefined,
    to: string | undefined,
    format: DailyNoteFormat | null,
    today: Date,
  ): Attempt<DailyNoteSpan | null> {
    if (from === undefined && to === undefined) return Outcomes.success(null)
    const malformed = DailyNoteSpan.findMalformed(from, to)
    if (malformed !== null) return Outcomes.failure('apply', malformed)
    const last = to ?? ObsidianMoment.formatIso(today)
    if (from !== undefined && from > last)
      return Outcomes.failure('apply', DailyNoteSpan.fromIsLater(from, last, to === undefined))
    if (format === null) return Outcomes.failure('apply', NO_DATED_NOTES)
    return Outcomes.success(new DailyNoteSpan(from ?? null, last, format, today))
  }

  private static findMalformed(from: string | undefined, to: string | undefined): string | null {
    if (from !== undefined && !DailyNoteSpan.isRealDate(from))
      return DailyNoteSpan.notADate('from', from)
    if (to !== undefined && !DailyNoteSpan.isRealDate(to)) return DailyNoteSpan.notADate('to', to)
    return null
  }

  // With no to sent, the bound is today, so the reason names today rather than a to.
  private static fromIsLater(from: string, last: string, toIsToday: boolean): string {
    if (toIsToday)
      return `from ${from} is later than today, ${last}, which a span with no to runs up to; send a from on or before today.`
    return `from ${from} is later than to ${last}; send the earlier day as from.`
  }

  private static isRealDate(value: string): boolean {
    return ISO_SHAPE.test(value) && ObsidianMoment.parseStrict(value, ObsidianMoment.ISO).isValid()
  }

  private static notADate(name: string, value: string): string {
    return (
      `${name} "${value}" is not a date written YYYY-MM-DD, such as 2026-10-19. ` +
      "Send the dates resolve_date gave, not the user's words."
    )
  }

  // Each path dated once; an undated one is left out.
  findDatedIn(paths: readonly string[]): NoteDate[] {
    return paths
      .map((path) => this.format.dateOf(path, this.today))
      .filter((date): date is NoteDate => date !== null && this.includes(date))
  }

  // Strings compare as dates because both are YYYY-MM-DD.
  private includes(date: NoteDate): boolean {
    return (this.from === null || date.isoDate >= this.from) && date.isoDate <= this.to
  }

  describe(): string {
    if (this.from === null) return `any day up to ${this.to}`
    return `${this.from} to ${this.to}`
  }
}
