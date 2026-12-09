import { ToolCall } from '../../model/providers/types'
import { RelativeDateResolver } from '../../model/relative-date-resolver'
import { ResolvedDate } from '../../model/resolved-date'
import { DailyNoteFinder } from '../../search/daily-notes/daily-note-finder'
import { NoteDate } from '../../search/daily-notes/note-date'
import { HarnessResult, Refusal, TurnState } from './harness-result'
import { TextResult } from './harness-results'
import { ProgressLine } from '../progress-line'
import { Today } from '../../model/today'

const YEAR_ASSUMED =
  " Its year was assumed, since the note's name carries none: say so to the user."

// The harness side of resolve_date: it reads the phrase off the call, asks the
// resolver, and reports. A resolved day also names its daily notes, which the
// turn records as returned by the vault so choose_note may offer them (D5).
export class DateToolService {
  // The instant is read per call rather than per session, in the same place
  // DateMessage reads it, so a turn running past midnight resolves against the
  // day it is on rather than the day it started.
  constructor(
    private nowFn: () => Date = () => new Date(),
    // Null names no note, as a vault with no daily-notes format does.
    private dailyNoteFinder: DailyNoteFinder | null = null,
  ) {}

  today(): Today {
    return Today.of(this.nowFn())
  }

  resolve(call: ToolCall, turn: TurnState): HarnessResult {
    const phrase = call.argument('phrase')
    const now = this.nowFn()
    const resolution = new RelativeDateResolver(now).resolve(phrase)
    switch (resolution.kind) {
      case 'day':
        return this.resolveDay(resolution, turn, now)
      case 'span':
        return new TextResult(
          resolution.describe(),
          ProgressLine.resolved(phrase, resolution.isoRange()),
        )
      case 'unresolved':
        return Refusal.of(resolution.reason)
    }
  }

  private resolveDay(day: ResolvedDate, turn: TurnState, now: Date): HarnessResult {
    const notes = this.findNotes(day, turn, now)
    if (notes !== null) turn.pathsReturnedByVault.recordPaths(notes.map((note) => note.path))
    return new TextResult(
      day.describe() + DateToolService.describeNotes(day, notes),
      ProgressLine.resolved(day.phrase, day.isoDate()),
    )
  }

  // Null where nothing can date a note, so the answer is the date alone.
  private findNotes(day: ResolvedDate, turn: TurnState, now: Date): NoteDate[] | null {
    if (this.dailyNoteFinder === null || turn.dailyNoteFormat === null) return null
    return this.dailyNoteFinder.findNotesDated(day.isoDate(), turn.dailyNoteFormat, now)
  }

  private static describeNotes(day: ResolvedDate, notes: NoteDate[] | null): string {
    if (notes === null) return ''
    if (notes.length === 0) return ` No daily note is dated ${day.isoDate()}.`
    const paths = notes.map((note) => note.path).join(', ')
    const named =
      notes.length === 1 ? `Its daily note is ${paths}.` : `Its daily notes are ${paths}.`
    return ` ${named}${notes.some((note) => note.yearAssumed) ? YEAR_ASSUMED : ''}`
  }
}
