import { describe, expect, it } from 'vitest'
import { HtmlText } from '../html-text'

describe('HtmlText', () => {
  describe('escape', () => {
    it('escapes the characters that would open a tag, an entity or end an attribute', () => {
      expect(HtmlText.escape('<b>"Tom & Jerry"</b>')).toBe(
        '&lt;b&gt;&quot;Tom &amp; Jerry&quot;&lt;/b&gt;',
      )
    })
  })
})
