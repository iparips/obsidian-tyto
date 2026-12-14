import { describe, expect, it } from 'vitest'
import { PageHtml } from '../page-html.mjs'

describe('PageHtml', () => {
  describe('escapeJson', () => {
    const json = JSON.stringify({ message: 'Unexpected </script><b> in a < b' })

    it('writes every < as \\u003c', () => {
      expect(PageHtml.escapeJson(json)).toBe(
        '{"message":"Unexpected \\u003c/script>\\u003cb> in a \\u003c b"}',
      )
    })

    it('reads back through JSON.parse as the input', () => {
      expect(JSON.parse(PageHtml.escapeJson(json))).toEqual(JSON.parse(json))
    })
  })

  describe('escapeScript', () => {
    it('closes off </script and </style', () => {
      expect(PageHtml.escapeScript('a</script>b</STYLE>c')).toBe('a<\\/script>b<\\/STYLE>c')
    })

    it('leaves any other < alone', () => {
      expect(PageHtml.escapeScript('if (a < b) x = "</div>"')).toBe('if (a < b) x = "</div>"')
    })
  })
})
