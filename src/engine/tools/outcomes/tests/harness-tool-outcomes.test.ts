import { describe, expect, it } from 'vitest'
import { TextReturned } from '../harness-tool-outcomes'
import { ProgressLine } from '../../../progress-line'

describe('TextReturned', () => {
  describe('constructor', () => {
    it('carries no further lines when built without them, so every existing construction is unchanged', () => {
      expect(
        new TextReturned('read', ProgressLine.read('a.md')).publishFurtherProgressLines,
      ).toEqual([])
    })
  })

  describe('publishingEach', () => {
    it('makes the first line the step summary and the rest the further lines', () => {
      const result = TextReturned.publishingEach('read', [
        ProgressLine.read('a.md'),
        ProgressLine.read('b.md'),
        ProgressLine.read('c.md'),
      ])

      expect(result).toEqual(
        new TextReturned('read', ProgressLine.read('a.md'), [
          ProgressLine.read('b.md'),
          ProgressLine.read('c.md'),
        ]),
      )
    })

    it('makes one line the step summary, with no further lines', () => {
      expect(TextReturned.publishingEach('read', [ProgressLine.read('a.md')])).toEqual(
        new TextReturned('read', ProgressLine.read('a.md'), []),
      )
    })
  })
})
