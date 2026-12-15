import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PageHtml } from '../page-html.mjs'

describe('PageHtml', () => {
  describe('build', () => {
    let folder

    beforeEach(() => {
      folder = mkdtempSync(join(tmpdir(), 'page-html-'))
    })

    afterEach(() => {
      rmSync(folder, { recursive: true, force: true })
    })

    it('inlines the bundle file in the script tag', () => {
      writeFileSync(join(folder, 'page.js'), 'window.bundled = true')

      const html = PageHtml.build({}, join(folder, 'page.js'))

      expect(html).toContain('<script>window.bundled = true</script>')
    })

    it('throws naming the build script when the bundle file is missing', () => {
      expect(() => PageHtml.build({}, join(folder, 'page.js'))).toThrow(
        "dist/page.js is missing: run the package's build script first",
      )
    })
  })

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
