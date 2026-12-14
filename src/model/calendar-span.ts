import { endOfMonth, endOfYear, format, getISOWeek, startOfMonth, startOfYear } from 'date-fns'

type SpanUnit = 'month' | 'year' | 'rolling'

// A month, a year or a stretch back to today that a phrase named, read as every
// day in it. The month carries its weeks because the vault's folders are week
// numbers; a year's would only say 1 to 52.
export class CalendarSpan {
  readonly kind = 'span' as const

  private constructor(
    readonly phrase: string,
    private readonly unit: SpanUnit,
    private readonly first: Date,
    private readonly last: Date,
  ) {}

  static ofMonth(phrase: string, date: Date): CalendarSpan {
    return new CalendarSpan(phrase, 'month', startOfMonth(date), endOfMonth(date))
  }

  static ofRolling(phrase: string, first: Date, today: Date): CalendarSpan {
    return new CalendarSpan(phrase, 'rolling', first, today)
  }

  static ofYear(phrase: string, date: Date): CalendarSpan {
    return new CalendarSpan(phrase, 'year', startOfYear(date), endOfYear(date))
  }

  // An answer rather than a refusal (D10), so it says what to do with the span.
  describe(): string {
    return (
      `"${this.phrase}" names ${this.nameOf()}, ${this.isoRange()}${this.weeksOf()}. ` +
      `Search it with one grep_notes call from ${this.isoFirst()} to ${this.isoLast()}, which covers ` +
      `every daily note in it, rather than asking the user which day they mean.`
    )
  }

  // "2026-10-19 to 2026-11-19", the step line's detail.
  isoRange(): string {
    return `${this.isoFirst()} to ${this.isoLast()}`
  }

  private nameOf(): string {
    switch (this.unit) {
      case 'month':
        return `a month, not a day: ${format(this.first, 'MMMM yyyy')}`
      case 'year':
        return `a year, not a day: ${format(this.first, 'yyyy')}`
      case 'rolling':
        return 'a span back to today, not a day'
    }
  }

  // A rolling span's last day is today, so its weeks run to today's.
  private weeksOf(): string {
    if (this.unit === 'year') return ''
    return `, weeks ${getISOWeek(this.first)} to ${getISOWeek(this.last)}`
  }

  private isoFirst(): string {
    return format(this.first, 'yyyy-MM-dd')
  }

  private isoLast(): string {
    return format(this.last, 'yyyy-MM-dd')
  }
}
