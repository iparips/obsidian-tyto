import { subDays, subMonths } from 'date-fns'
import { CalendarSpan } from './calendar-span'

const NUMBER_WORDS = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
]
const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]

const ROLLING_MONTH = /\b(?:last|past) month\b/i
const ROLLING_COUNT = new RegExp(
  `\\b(?:last|past) (\\d+|${NUMBER_WORDS.join('|')}) (days?|weeks?)\\b`,
  'i',
)
const MONTH_OF_YEAR = new RegExp(`\\b(${MONTHS.join('|')})(?: of)? (this|last) year\\b`, 'i')

// The spans chrono misreads, caught before it sees the phrase: on 2026-11-19 it
// reads "the past 30 days" as the one day 2026-10-20 (D7).
export class SpanPhraseReader {
  static findSpan(phrase: string, now: Date): CalendarSpan | null {
    if (ROLLING_MONTH.test(phrase)) return CalendarSpan.ofRolling(phrase, subMonths(now, 1), now)
    const count = ROLLING_COUNT.exec(phrase)
    if (count !== null) return SpanPhraseReader.buildCountedSpan(phrase, count, now)
    const month = MONTH_OF_YEAR.exec(phrase)
    if (month !== null) return SpanPhraseReader.buildMonthOfYear(phrase, month, now)
    return null
  }

  // The first day is today minus the length, so "the past 30 days" holds 31 dates.
  private static buildCountedSpan(phrase: string, match: RegExpExecArray, now: Date): CalendarSpan {
    const count = SpanPhraseReader.parseCount(match[1])
    const days = match[2].toLowerCase().startsWith('week') ? count * 7 : count
    return CalendarSpan.ofRolling(phrase, subDays(now, days), now)
  }

  private static parseCount(written: string): number {
    const word = NUMBER_WORDS.indexOf(written.toLowerCase())
    return word === -1 ? Number(written) : word + 1
  }

  private static buildMonthOfYear(phrase: string, match: RegExpExecArray, now: Date): CalendarSpan {
    const month = MONTHS.indexOf(match[1].toLowerCase())
    const year = now.getFullYear() - (match[2].toLowerCase() === 'last' ? 1 : 0)
    return CalendarSpan.ofMonth(phrase, new Date(year, month, 1))
  }
}
