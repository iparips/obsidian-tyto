import { describe, expect, it } from 'vitest'
import { NotesReadReport } from '../notes-read-report'
import { NoteRead, NoteReadFailed, NoteSkippedForLength } from '../note-read-outcome'

const PATH = 'Journal/10-22-Thu.md'

describe('NotesReadReport', () => {
  describe('buildNoteText', () => {
    it('puts present contents under the line naming the note', () => {
      expect(NotesReadReport.buildNoteText(PATH, '# 10-22-Thu')).toBe(
        'Contents of Journal/10-22-Thu.md (this line is not part of the note):\n# 10-22-Thu',
      )
    })

    it('says a note of whitespace is empty and the read succeeded', () => {
      expect(NotesReadReport.buildNoteText(PATH, ' \n')).toBe(
        'Journal/10-22-Thu.md is empty; the read succeeded and there is nothing in the note to anchor to',
      )
    })
  })

  describe('buildResult', () => {
    const THU = 'Journal/10-22-Thu.md'
    const FRI = 'Journal/10-23-Fri.md'
    const MISSING = 'Journal/10-32-Fri.md'
    const LONG = 'Meetings/Quarterly planning.md'
    const THU_TEXT = `Contents of ${THU} (this line is not part of the note):\n# 10-22-Thu`
    const FRI_TEXT = `Contents of ${FRI} (this line is not part of the note):\n# 10-23-Fri`

    it('joins the note texts by a blank line, with no unread block, when every note was read', () => {
      const result = NotesReadReport.buildResult([
        new NoteRead(THU, '# 10-22-Thu'),
        new NoteRead(FRI, '# 10-23-Fri'),
      ])

      expect(result).toBe(`${THU_TEXT}\n\n${FRI_TEXT}`)
    })

    it('leads with the count of notes not read and the reason line for a failed read', () => {
      const result = NotesReadReport.buildResult([
        new NoteRead(THU, '# 10-22-Thu'),
        new NoteReadFailed(MISSING, `no note at ${MISSING}`),
        new NoteRead(FRI, '# 10-23-Fri'),
      ])

      expect(result).toBe(
        `1 of 3 notes were not read:\n- no note at ${MISSING}\n\n${THU_TEXT}\n\n${FRI_TEXT}`,
      )
    })

    it('names a note skipped for its length, with its length, and says to read it on its own', () => {
      const result = NotesReadReport.buildResult([
        new NoteRead(THU, '# 10-22-Thu'),
        new NoteSkippedForLength(LONG, 24310),
      ])

      expect(result).toBe(
        `1 of 2 notes were not read:\n- ${LONG} is 24310 characters, too long to read with other notes; read it on its own\n\n${THU_TEXT}`,
      )
    })

    it('returns the unread block alone when no note was read', () => {
      const result = NotesReadReport.buildResult([
        new NoteReadFailed(MISSING, `no note at ${MISSING}`),
        new NoteSkippedForLength(LONG, 24310),
      ])

      expect(result).toBe(
        `2 of 2 notes were not read:\n- no note at ${MISSING}\n- ${LONG} is 24310 characters, too long to read with other notes; read it on its own`,
      )
    })
  })
})
