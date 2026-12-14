import { describe, expect, it } from 'vitest'
import { DailyNoteFinder } from '../daily-note-finder'
import { DailyNoteFormat } from '../daily-note-format'
import { NoteDate } from '../note-date'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'

const FORMAT = new DailyNoteFormat('[Week-]WW/MM-DD-ddd')
const THURSDAY = new Date(2026, 10, 19)
const JOURNAL = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
const ARCHIVED = '5 - Archive/2026/Journal/Week-47/11-18-Wed.md'

const find = (vault: FakeVault, isoDate: string) =>
  new DailyNoteFinder(vault.asVault()).findNotesDated(isoDate, FORMAT, THURSDAY)

describe('DailyNoteFinder', () => {
  describe('findNotesDated', () => {
    it('answers every note dated that day, in path order', () => {
      const vault = new FakeVault().withNote(ARCHIVED, '').withNote(JOURNAL, '')

      expect(find(vault, '2026-11-18')).toEqual([
        new NoteDate(JOURNAL, '2026-11-18', false),
        new NoteDate(ARCHIVED, '2026-11-18', false),
      ])
    })

    it('answers an empty list when no note is dated that day', () => {
      const vault = new FakeVault().withNote(JOURNAL, '')

      expect(find(vault, '2026-11-17')).toEqual([])
    })

    it('leaves out an undated note in the day’s week folder', () => {
      const vault = new FakeVault().withNote('1 - Journal/Weekly/Week-47/Plan.md', '')

      expect(find(vault, '2026-11-18')).toEqual([])
    })
  })
})
