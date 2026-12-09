import type { Moment } from 'moment'
import { moment as obsidianMoment } from 'obsidian'
import { NoteDate } from './note-date'
import { NoteYearRule } from './note-year-rule'

// Obsidian types moment as a namespace import, which esModuleInterop leaves uncallable.
const moment = obsidianMoment as unknown as (input: string, format: string, strict: boolean) => Moment

const ISO = 'YYYY-MM-DD'
const YEAR_TOKEN = /Y|G|g/
const ISO_IN_NAME = /\d{4}-\d{2}-\d{2}/

// The vault's daily-note format, which dates a path by its tail wherever the note is filed.
export class DailyNoteFormat {
  // Obsidian's own default, used when daily-notes.json or its format key is absent.
  static readonly DEFAULT = ISO

  constructor(readonly format: string) {}

  // Null for an undated note: no match, no round-tripping year, and no ISO date in the name.
  dateOf(path: string, today: Date): NoteDate | null {
    const tail = this.getTail(path)
    if (tail !== null) {
      const dated = this.hasYearToken() ? this.dateWithYear(path, tail) : this.dateByYearRule(path, tail, today)
      if (dated !== null) return dated
    }
    return DailyNoteFormat.dateByIsoInName(path)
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
    const parsed = moment(tail, this.format, true)
    if (!this.isExact(parsed, tail)) return null
    return new NoteDate(path, parsed.format(ISO), false)
  }

  // Moment checks a weekday only when the input carries a year, so each candidate is spliced on.
  private dateByYearRule(path: string, tail: string, today: Date): NoteDate | null {
    const candidates = NoteYearRule.findCandidates(path, this.format, today)
    const parsed = candidates.years
      .map((year) => moment(`${tail} ${year}`, `${this.format} YYYY`, true))
      .find((date) => this.isExact(date, tail) && DailyNoteFormat.isNotAfter(date, candidates.latest))
    return parsed === undefined ? null : new NoteDate(path, parsed.format(ISO), candidates.assumed)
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
    if (found === null || !moment(found[0], ISO, true).isValid()) return null
    return new NoteDate(path, found[0], false)
  }
}
