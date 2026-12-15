import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PAGE = join(dirname(fileURLToPath(import.meta.url)), 'page')

// The page as one file that opens from disk: the bundle, stylesheet and data all inlined.
export class PageHtml {
  // Bun.build returns the bundle in memory when given no outdir, so nothing lands beside the page.
  static async build(data) {
    const result = await globalThis.Bun.build({
      entrypoints: [join(PAGE, 'main.mjs')],
      format: 'iife',
      target: 'browser',
    })
    if (!result.success) throw new AggregateError(result.logs, 'Bun.build failed for the page')
    const script = await result.outputs[0].text()
    const css = readFileSync(join(PAGE, 'page.css'), 'utf8')
    return PageHtml.render(PageHtml.escapeScript(css), PageHtml.escapeScript(script), data)
  }

  static render(css, script, data) {
    const json = PageHtml.escapeJson(JSON.stringify(data))
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Code health</title>
<style>${css}</style>
</head>
<body>
<header id="toolbar"></header>
<div id="legend"></div>
<main id="panes"><nav id="tree"></nav><div class="divider"></div><section id="map"></section><div class="divider"></div><aside id="details"></aside></main>
<script type="application/json" id="report-data">${json}</script>
<script>${script}</script>
</body>
</html>
`
  }

  // Writes every < as <, which JSON.parse reads back, so no message closes the data tag.
  static escapeJson(json) {
    return json.replaceAll('<', '\\u003c')
  }

  static escapeScript(text) {
    return text.replace(/<\/(script|style)/gi, '<\\/$1')
  }
}
