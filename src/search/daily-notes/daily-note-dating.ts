import { DailyNoteFormat } from './daily-note-format'
import { NoteDate } from './note-date'

// The vault's format with the turn's today, which its year rule reads: what a grep with no span
// needs to date a path.
export class DailyNoteDating {
  private constructor(
    private readonly format: DailyNoteFormat,
    private readonly today: Date,
  ) {}

  // Null where the vault dates no notes, because the Daily notes core plugin is off.
  static of(format: DailyNoteFormat | null, today: Date): DailyNoteDating | null {
    return format === null ? null : new DailyNoteDating(format, today)
  }

  // Each path dated once; an undated one is left out.
  findDatesIn(paths: readonly string[]): NoteDate[] {
    return paths
      .map((path) => this.format.dateOf(path, this.today))
      .filter((date): date is NoteDate => date !== null)
  }
}
