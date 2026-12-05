import { describe, expect, it } from 'vitest'
import { NoteMetadataParser } from '../note-metadata-parser'

const at = { line: 0, col: 0, offset: 0 }
const tagCache = (tag: string) => ({ tag, position: { start: at, end: at } })

describe('NoteMetadataParser', () => {
  describe('parse', () => {
    it('answers the parsed frontmatter object', () => {
      expect(NoteMetadataParser.parse('---\ntags: [a]\nstatus: open\n---\nbody')).toEqual({
        tags: [],
        frontmatter: { tags: ['a'], status: 'open' },
      })
    })

    it('answers no frontmatter and the inline tags for a note without a block', () => {
      expect(NoteMetadataParser.parse('body #idea')).toEqual({ tags: [tagCache('#idea')] })
    })

    it('opens no frontmatter for a delimiter that is not on the first line', () => {
      expect(NoteMetadataParser.parse('intro\n---\ntags: [a]\n---\n')).toEqual({ tags: [] })
    })

    it('scans an unclosed block as body', () => {
      expect(NoteMetadataParser.parse('---\nnote #open')).toEqual({ tags: [tagCache('#open')] })
    })

    it('answers no frontmatter for YAML that fails to parse', () => {
      expect(NoteMetadataParser.parse('---\ntags: [a\n---\nbody')).toEqual({ tags: [] })
    })

    it('reads no inline tag from a hash inside the frontmatter', () => {
      expect(NoteMetadataParser.parse('---\nnote: " #hidden"\n---\n').tags).toEqual([])
    })
  })
})
