/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest'
import { getAllTags, TFile } from 'obsidian'
import { FakeVault } from '../../obsidian/fake-vault'
import { SampleVault } from '../../evals/vault/sample-vault'
import { anEvalCase } from '../../evals/eval-case-builder'

// Recorded once from Obsidian by hand; until then this is skipped rather than
// restating the parser in a fixture written by hand.
const FIXTURE = Object.values(
  import.meta.glob<Record<string, string[]>>('/evals/obsidian-tags.json', {
    import: 'default',
    eager: true,
  }),
)[0]

const parsedTags = (): Record<string, string[]> => {
  const attempt = SampleVault.load()
  if (attempt.hasFailed()) throw new Error(attempt.message)
  const vault = new FakeVault()
  const notes = attempt.value.getNotesFor(anEvalCase())
  notes.forEach((note, path) => vault.withNote(path, note.content, note.mtime))
  return Object.fromEntries(
    [...notes.keys()].map((path) => {
      const cache = vault.asMetadataCache().getFileCache({ path } as TFile)
      return [path, (cache ? getAllTags(cache) : null) ?? []]
    }),
  )
}

describe.skipIf(!FIXTURE)(
  'the sample vault against Obsidian (record evals/obsidian-tags.json with the tags acceptance check)',
  () => {
    it('answers each note tags as Obsidian recorded them, for exactly the notes in the vault', () => {
      expect(parsedTags()).toEqual(FIXTURE)
    })
  },
)
