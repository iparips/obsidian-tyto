import { endOfMonth, endOfYear, format, getISOWeek, startOfMonth, startOfYear } from 'date-fns'

// A month, a year or a stretch back to today that a phrase named, read as every
// day in it. The month carries its weeks because the vault's folders are week
// numbers; a year's would only say 1 to 52.
export class CalendarSpan {
  readonly kind = 'span' as const

  private constructor(
    readonly phrase: string,
    private readonly name: string,
    private readonly first: Date,
    private readonly last: Date,
    private readonly weeks: string,
  ) {}

  static ofMonth(phrase: string, date: Date): CalendarSpan {
    const first = startOfMonth(date)
    const last = endOfMonth(date)
    const weeks = `, weeks ${getISOWeek(first)} to ${getISOWeek(last)}`
    return new CalendarSpan(
      phrase,
      `a month, not a day: ${format(first, 'MMMM yyyy')}`,
      first,
      last,
      weeks,
    )
  }

  static ofRolling(phrase: string, first: Date, today: Date): CalendarSpan {
    const weeks = `, weeks ${getISOWeek(first)} to ${getISOWeek(today)}`
    return new CalendarSpan(phrase, 'a span back to today, not a day', first, today, weeks)
  }

  static ofYear(phrase: string, date: Date): CalendarSpan {
    const first = startOfYear(date)
    return new CalendarSpan(
      phrase,
      `a year, not a day: ${format(first, 'yyyy')}`,
      first,
      endOfYear(date),
      '',
    )
  }

  // Typed as the other side of the union rather than boolean, as ResolvedDate's is.
  hasFailed(): this is never {
    return false
  }

  // An answer rather than a refusal (D10), so it says what to do with the span.
  describe(): string {
    return (
      `"${this.phrase}" names ${this.name}, ${this.isoRange()}${this.weeks}. ` +
      `Search it with one grep_notes call from ${this.isoFirst()} to ${this.isoLast()}, which covers ` +
      `every daily note in it, rather than asking the user which day they mean.`
    )
  }

  // "2026-10-19 to 2026-11-19", the step line's detail.
  isoRange(): string {
    return `${this.isoFirst()} to ${this.isoLast()}`
  }

  private isoFirst(): string {
    return format(this.first, 'yyyy-MM-dd')
  }

  private isoLast(): string {
    return format(this.last, 'yyyy-MM-dd')
  }
}
