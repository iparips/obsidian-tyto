import { describe, expect, it } from 'vitest'
import { AbridgedText } from '../abridged-text'

describe('AbridgedText', () => {
  describe('clipResult', () => {
    it('leaves a result of 500 characters unchanged', () => {
      const content = 'a'.repeat(500)

      expect(AbridgedText.clipResult(content)).toBe(content)
    })

    it('keeps the first 500 characters of a longer result and says how many more were clipped', () => {
      expect(AbridgedText.clipResult('a'.repeat(500) + 'b'.repeat(5500))).toBe(
        `${'a'.repeat(500)}\n[clipped: 5,500 more characters]`,
      )
    })
  })

  describe('describeArgument', () => {
    it('names the length, grouped by thousands', () => {
      expect(AbridgedText.describeArgument('x'.repeat(2345))).toBe('[2,345 characters, not resent]')
    })
  })
})
