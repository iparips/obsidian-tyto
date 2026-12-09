import { CandidateYears } from './candidate-years'

const WEEKDAY_TOKEN = /d|E/
// Two years sharing a weekday for one date are at least five apart, and 28 reach a 29 February.
const WEEKDAY_REACH = 28
// Eight years back reach the last 29 February.
const ASSUMED_REACH = 8
const DAYS_AHEAD = 7

// Which years to try for a format with no year token: a year folder, else the
// nearest year whose weekday fits, else the latest day up to a week ahead (D2, D8).
export class NoteYearRule {
  static findCandidates(path: string, format: string, today: Date): CandidateYears {
    const folderYear = NoteYearRule.findYearFolder(path, format)
    if (folderYear !== null) return new CandidateYears([folderYear], false, null)
    if (WEEKDAY_TOKEN.test(NoteYearRule.stripLiterals(format)))
      return new CandidateYears(NoteYearRule.buildNearestYears(today), false, null)
    return new CandidateYears(
      NoteYearRule.buildYearsDownward(today),
      true,
      NoteYearRule.buildLatest(today),
    )
  }

  static stripLiterals(format: string): string {
    return format.replace(/\[[^\]]*\]/g, '')
  }

  // The last four-digit segment before the tail the format names.
  private static findYearFolder(path: string, format: string): number | null {
    const tailLength = NoteYearRule.stripLiterals(format).split('/').length
    const folders = path.split('/').slice(0, -tailLength)
    const years = folders.filter((segment) => /^\d{4}$/.test(segment))
    return years.length === 0 ? null : Number(years[years.length - 1])
  }

  // Today's year, then minus one, plus one, minus two, and so on, to minus 28.
  private static buildNearestYears(today: Date): number[] {
    const year = today.getFullYear()
    const offsets = Array.from({ length: WEEKDAY_REACH }, (_unused, index) => index + 1)
    const years = offsets.flatMap((offset) => [year - offset, year + offset])
    return [year, ...years.slice(0, -1)]
  }

  private static buildYearsDownward(today: Date): number[] {
    const top = today.getFullYear() + 1
    return Array.from({ length: ASSUMED_REACH + 2 }, (_unused, index) => top - index)
  }

  private static buildLatest(today: Date): Date {
    const latest = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    latest.setDate(latest.getDate() + DAYS_AHEAD)
    return latest
  }
}
