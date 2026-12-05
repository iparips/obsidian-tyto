import { endOfMonth, endOfYear, format, getISOWeek, startOfMonth, startOfYear } from 'date-fns'

// A month or a year a phrase named, read as every day in it. The month carries
// its weeks because the vault's folders are week numbers; a year's would only
// say 1 to 52.
export class CalendarSpan {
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

  describe(): string {
    return (
      `"${this.phrase}" names ${this.name}, ${format(this.first, 'yyyy-MM-dd')} to ${format(this.last, 'yyyy-MM-dd')}${this.weeks}. ` +
      `Treat it as that span and search every day in it, rather than asking the user which day they mean.`
    )
  }
}
