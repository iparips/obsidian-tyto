import { describe, expect, it } from 'vitest'
import { SampleVault } from '../sample-vault'
import { anEvalCase } from '../../eval-case-builder'

const FILES = {
  '/evals/vault/Inbox.md': 'inbox',
  '/evals/vault/Projects/garden.md': 'garden',
  '/evals/vault/.obsidian/daily-notes.json': JSON.stringify({ folder: 'Journal' }),
  '/evals/vault/.obsidian/core-plugins.json': JSON.stringify({ 'daily-notes': true }),
}
const MODIFIED = "Inbox.md: '2026-11-18T10:00'\nProjects/garden.md: '2026-11-17T08:30'\n"

const vaultOf = (files: Record<string, string> = FILES, modified = MODIFIED): SampleVault => {
  const attempt = SampleVault.fromFiles(files, modified)
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const failureOf = (files: Record<string, string>, modified: string): string => {
  const attempt = SampleVault.fromFiles(files, modified)
  return attempt.hasFailed() ? attempt.message : 'loaded'
}

describe('SampleVault', () => {
  describe('fromFiles', () => {
    it('keys each note by its vault path with its listed mtime', () => {
      expect(vaultOf().getNotesFor(anEvalCase())).toEqual(
        new Map([
          ['Inbox.md', { content: 'inbox', mtime: new Date(2026, 10, 18, 10).getTime() }],
          [
            'Projects/garden.md',
            { content: 'garden', mtime: new Date(2026, 10, 17, 8, 30).getTime() },
          ],
        ]),
      )
    })

    it('reads the daily notes settings rather than holding them as a note', () => {
      expect(
        vaultOf()
          .getDailyNotesSettings()
          .getNotePathFor(new Date(2026, 10, 19)),
      ).toBe('Journal/2026-11-19.md')
    })

    it('keeps the settings files as config files by name, out of the notes and mtime check', () => {
      expect(vaultOf().getConfigFiles()).toEqual(
        new Map([
          ['daily-notes.json', JSON.stringify({ folder: 'Journal' })],
          ['core-plugins.json', JSON.stringify({ 'daily-notes': true })],
        ]),
      )
    })

    it('fails naming a note with no listed mtime', () => {
      expect(failureOf({ ...FILES, '/evals/vault/New.md': 'new' }, MODIFIED)).toBe(
        'New.md has no modified time',
      )
    })

    it('fails naming a listed mtime for a missing note', () => {
      expect(failureOf(FILES, `${MODIFIED}Gone.md: '2026-11-18T10:00'\n`)).toBe(
        'Gone.md is listed in modified.yaml but is not in the vault',
      )
    })
  })

  describe('getNotesFor', () => {
    const today = new Date(2026, 10, 19, 9)

    it('adds an overlay note absent from the vault at the case instant', () => {
      const notes = vaultOf().getNotesFor(
        anEvalCase({ today, overlayNotes: new Map([['New.md', 'new']]) }),
      )

      expect(notes.get('New.md')).toEqual({ content: 'new', mtime: today.getTime() })
    })

    it('replaces a vault note with an overlay note', () => {
      const notes = vaultOf().getNotesFor(
        anEvalCase({ today, overlayNotes: new Map([['Inbox.md', 'replaced']]) }),
      )

      expect(notes.get('Inbox.md')).toEqual({ content: 'replaced', mtime: today.getTime() })
    })

    it('leaves the snapshot unchanged for the next run', () => {
      const vault = vaultOf()
      vault.getNotesFor(anEvalCase({ overlayNotes: new Map([['Inbox.md', 'replaced']]) }))

      expect(vault.getNotesFor(anEvalCase()).get('Inbox.md')?.content).toBe('inbox')
    })
  })
})
