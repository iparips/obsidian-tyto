import { describe, expect, it } from 'vitest'
import { InlineTagScanner } from '../inline-tag-scanner'

describe('InlineTagScanner', () => {
  describe('scan', () => {
    it('returns a tag after a space with its hash', () => {
      expect(InlineTagScanner.scan('booked the #dentist today')).toEqual(['#dentist'])
    })

    it('returns a tag at the start of a line', () => {
      expect(InlineTagScanner.scan('first line\n#errand to run')).toEqual(['#errand'])
    })

    it('returns a nested tag whole, with no parent tag', () => {
      expect(InlineTagScanner.scan('see #health/massage')).toEqual(['#health/massage'])
    })

    it('stops a tag before the punctuation that ends it', () => {
      expect(InlineTagScanner.scan('done, #garden.')).toEqual(['#garden'])
    })

    it('returns mixed case as written', () => {
      expect(InlineTagScanner.scan('a #ProjectX note')).toEqual(['#ProjectX'])
    })

    it('returns a tag written twice twice', () => {
      expect(InlineTagScanner.scan('#gym then #gym')).toEqual(['#gym', '#gym'])
    })

    describe('when the hash is not a tag', () => {
      it('ignores a heading hash followed by a space', () => {
        expect(InlineTagScanner.scan('# Heading')).toEqual([])
      })

      it('ignores a run of digits only', () => {
        expect(InlineTagScanner.scan('issue #2026')).toEqual([])
      })

      it('ignores a hash inside a word', () => {
        expect(InlineTagScanner.scan('C#sharp')).toEqual([])
      })

      it('ignores a hash inside a wikilink or after a URL slash', () => {
        expect(InlineTagScanner.scan('[[Note#Section]] and https://x.test/#top')).toEqual([])
      })

      it('ignores a hash inside a fenced code block', () => {
        expect(InlineTagScanner.scan('```\n#notatag\n```\nafter')).toEqual([])
      })

      it('ignores a hash inside an inline code span', () => {
        expect(InlineTagScanner.scan('run `#notatag` here')).toEqual([])
      })
    })
  })
})
