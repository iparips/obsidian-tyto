import { describe, expect, it } from 'vitest'
import { NoteExcerpt } from '../note-excerpt'

const matchesOf = (content: string, pattern: string): RegExpMatchArray[] => [
  ...content.matchAll(new RegExp(pattern, 'g')),
]

describe('NoteExcerpt', () => {
  describe('around', () => {
    it('cuts 100 characters before a match in the middle of a long note, 200 wide, with an ellipsis at both ends', () => {
      const content = 'a'.repeat(300) + 'b'.repeat(200) + 'c'.repeat(300)

      expect(NoteExcerpt.around(content, 400)).toBe(`...${'b'.repeat(200)}...`)
    })

    it('starts at 0 with no leading ellipsis for a match near the start', () => {
      const content = 'b'.repeat(200) + 'c'.repeat(100)

      expect(NoteExcerpt.around(content, 20)).toBe(`${'b'.repeat(200)}...`)
    })

    it("stops at the note's end with no trailing ellipsis for a match near the end", () => {
      const content = 'a'.repeat(100) + 'b'.repeat(150)

      expect(NoteExcerpt.around(content, 240)).toBe(`...${'b'.repeat(110)}`)
    })
  })

  describe('countMatchesOutside', () => {
    it('counts none outside for one match', () => {
      const content = `${'x'.repeat(500)} grateful ${'x'.repeat(500)}`

      expect(NoteExcerpt.countMatchesOutside(content, matchesOf(content, 'grateful'))).toBe(0)
    })

    it('counts none outside for two matches within 100 characters', () => {
      const content = `${'x'.repeat(500)} grateful ${'x'.repeat(50)} grateful ${'x'.repeat(500)}`

      expect(NoteExcerpt.countMatchesOutside(content, matchesOf(content, 'grateful'))).toBe(0)
    })

    it('counts one outside for two matches over 350 characters apart', () => {
      const content = `${'x'.repeat(500)} grateful ${'x'.repeat(360)} grateful ${'x'.repeat(500)}`

      expect(NoteExcerpt.countMatchesOutside(content, matchesOf(content, 'grateful'))).toBe(1)
    })

    it("counts a match straddling the window's end as outside", () => {
      const content = `${'x'.repeat(100)}grateful${'x'.repeat(88)}grateful${'x'.repeat(100)}`

      expect(NoteExcerpt.countMatchesOutside(content, matchesOf(content, 'grateful'))).toBe(1)
    })

    it("uses the window clamped at 0, as around does, for a first match near the note's start", () => {
      const content = `grateful${'x'.repeat(184)}grateful${'x'.repeat(100)}`

      expect(NoteExcerpt.countMatchesOutside(content, matchesOf(content, 'grateful'))).toBe(0)
    })
  })
})
