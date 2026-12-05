import { describe, expect, it } from 'vitest'
import { getAllTags } from 'obsidian'
import { NoteMetadataParser } from '../note-metadata-parser'

const tagsOf = (content: string) => getAllTags(NoteMetadataParser.parse(content))

describe('getAllTags', () => {
  describe('over frontmatter tags', () => {
    it('hashes a flow list', () => {
      expect(tagsOf('---\ntags: [health, gym]\n---\n')).toEqual(['#health', '#gym'])
    })

    it('hashes a block list', () => {
      expect(tagsOf('---\ntags:\n  - health\n  - gym\n---\n')).toEqual(['#health', '#gym'])
    })

    it('splits a comma-separated string into one tag each', () => {
      expect(tagsOf('---\ntags: health, gym\n---\n')).toEqual(['#health', '#gym'])
    })

    it('reads a tag key beside a tags key', () => {
      expect(tagsOf('---\ntags: [health]\ntag: gym\n---\n')).toEqual(['#health', '#gym'])
    })

    it('reads a Tags key in capitals', () => {
      expect(tagsOf('---\nTags: [health]\n---\n')).toEqual(['#health'])
    })

    it('does not hash an entry already hashed', () => {
      expect(tagsOf('---\ntags: ["#health"]\n---\n')).toEqual(['#health'])
    })

    it('drops the empty entry a trailing comma leaves', () => {
      expect(tagsOf('---\ntags: health,\n---\n')).toEqual(['#health'])
    })
  })

  it('puts inline tags before frontmatter tags', () => {
    expect(tagsOf('---\ntags: [gym]\n---\nbody #idea')).toEqual(['#idea', '#gym'])
  })

  it('answers null for a note with neither', () => {
    expect(tagsOf('plain body')).toBeNull()
  })
})
