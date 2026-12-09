import { Vault } from 'obsidian'
import { DailyNoteFormat } from './daily-note-format'
import { NoteDate } from './note-date'

// Lists the daily notes for one day, wherever each is filed.
export class DailyNoteFinder {
  constructor(private vault: Vault) {}

  // Every markdown note the format dates on isoDate, in path order.
  findNotesDated(isoDate: string, format: DailyNoteFormat, today: Date): NoteDate[] {
    return this.vault
      .getMarkdownFiles()
      .map((file) => format.dateOf(file.path, today))
      .filter((dated): dated is NoteDate => dated !== null && dated.isoDate === isoDate)
      .sort((left, right) => left.path.localeCompare(right.path))
  }
}
