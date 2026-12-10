import { NoteRead, NoteReadOutcome } from './note-read-outcome'

// What the model reads back from read_note.
export class NotesReadReport {
  // The block naming every note not read leads, so a reader of a long result
  // meets it before the bodies. Then each note read, in the order sent.
  static buildResult(outcomes: readonly NoteReadOutcome[]): string {
    const unread = NotesReadReport.buildUnreadBlock(outcomes)
    const texts = outcomes
      .filter((outcome): outcome is NoteRead => outcome.kind === 'read')
      .map((note) => NotesReadReport.buildNoteText(note.path, note.contents))
    return [unread, ...texts].filter((part) => part.length > 0).join('\n\n')
  }

  private static buildUnreadBlock(outcomes: readonly NoteReadOutcome[]): string {
    const lines = outcomes.flatMap((outcome) => NotesReadReport.describeUnread(outcome))
    if (lines.length === 0) return ''
    return [`${lines.length} of ${outcomes.length} notes were not read:`, ...lines].join('\n')
  }

  private static describeUnread(outcome: NoteReadOutcome): string[] {
    switch (outcome.kind) {
      case 'read':
        return []
      case 'failed':
        return [`- ${outcome.reason}`]
      case 'skippedForLength':
        return [
          `- ${outcome.path} is ${outcome.length} characters, too long to read with other notes; read it on its own`,
        ]
    }
  }

  // One note's text: its body under a line naming it, or the line saying it is empty.
  // An empty note read back as an empty string is indistinguishable from a read
  // that answered nothing, so the model retries it until the turn runs out of
  // steps. Saying the note is empty is the whole fix: the read succeeded, and
  // the model needs to know it may write rather than read again.
  static buildNoteText(path: string, contents: string): string {
    if (contents.trim().length > 0) return NotesReadReport.namedForItsNote(path, contents)
    return `${path} is empty; the read succeeded and there is nothing in the note to anchor to`
  }

  // A batch of reads returns bodies the model can only match to their notes by
  // call id, so it re-read a note to learn which body was which. The line says
  // it is not the note's, so a write_note copying the body leaves it behind.
  private static namedForItsNote(path: string, contents: string): string {
    return `Contents of ${path} (this line is not part of the note):\n${contents}`
  }
}
