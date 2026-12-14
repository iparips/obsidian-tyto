import type { Moment } from 'moment'
import { NoteDate } from './note-date'
import { NoteYearRule } from './note-year-rule'
import { ObsidianMoment } from './obsidian-moment'

const ISO = ObsidianMoment.ISO
const YEAR_TOKEN = /Y|G|g/
const ISO_IN_NAME = /\d{4}-\d{2}-\d{2}/

// The vault's daily-note format, which dates a path by its tail wherever the note is filed.
export class DailyNoteFormat {
  // Obsidian's own default, used when daily-notes.json or its format key is absent.
  static readonly DEFAULT = ISO

  constructor(readonly format: string) {}

  // Null for an undated note: no match, no round-tripping year, and no ISO date in the name.
  dateOf(path: string, today: Date): NoteDate | null {
    return this.findDateInTail(path, today) ?? DailyNoteFormat.dateByIsoInName(path)
  }

  // Null where the path has no tail as long as the format, or the tail does not parse.
  private findDateInTail(path: string, today: Date): NoteDate | null {
    const tail = this.getTail(path)
    if (tail === null) return null
    return this.hasYearToken()
      ? this.dateWithYear(path, tail)
      : this.dateByYearRule(path, tail, today)
  }

  // As many trailing segments as the format has, .md stripped.
  private getTail(path: string): string | null {
    const length = NoteYearRule.stripLiterals(this.format).split('/').length
    const segments = path.replace(/\.md$/, '').split('/')
    return segments.length < length ? null : segments.slice(-length).join('/')
  }

  private hasYearToken(): boolean {
    return YEAR_TOKEN.test(NoteYearRule.stripLiterals(this.format))
  }

  private dateWithYear(path: string, tail: string): NoteDate | null {
    const parsed = ObsidianMoment.parseStrict(tail, this.format)
    if (!this.isExact(parsed, tail)) return null
    return new NoteDate(path, parsed.format(ISO), false)
  }

  // Moment checks a weekday only when the input carries a year, so each candidate is spliced on.
  // The shape is checked once first, since most of a vault is not daily notes.
  private dateByYearRule(path: string, tail: string, today: Date): NoteDate | null {
    if (!this.hasShape(tail)) return null
    const candidates = NoteYearRule.findCandidates(path, this.format, today)
    const year = candidates.years.find((candidate) =>
      this.fitsYear(tail, candidate, candidates.latest),
    )
    if (year === undefined) return null
    return new NoteDate(path, this.parseInYear(tail, year).format(ISO), candidates.assumed)
  }

  // Every token and character consumed; a date that only overflows, such as 02-29, still fits.
  private hasShape(tail: string): boolean {
    const flags = ObsidianMoment.parseStrict(tail, this.format).parsingFlags()
    return (
      flags.unusedTokens.length === 0 && flags.unusedInput.length === 0 && flags.charsLeftOver === 0
    )
  }

  private fitsYear(tail: string, year: number, latest: Date | null): boolean {
    const date = this.parseInYear(tail, year)
    return this.isExact(date, tail) && DailyNoteFormat.isNotAfter(date, latest)
  }

  private parseInYear(tail: string, year: number): Moment {
    return ObsidianMoment.parseStrict(`${tail} ${year}`, `${this.format} YYYY`)
  }

  // Moment never checks a week token, so the date must also format back to the tail.
  private isExact(date: Moment, tail: string): boolean {
    return date.isValid() && date.format(this.format) === tail
  }

  private static isNotAfter(date: Moment, latest: Date | null): boolean {
    return latest === null || date.toDate() <= latest
  }

  // A note named before the format changed, since YYYY-MM-DD is Obsidian's default.
  private static dateByIsoInName(path: string): NoteDate | null {
    const name = path.slice(path.lastIndexOf('/') + 1)
    const found = ISO_IN_NAME.exec(name)
    if (found === null || !ObsidianMoment.parseStrict(found[0], ISO).isValid()) return null
    return new NoteDate(path, found[0], false)
  }
}
