import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPORT_PAGE = dirname(fileURLToPath(import.meta.url))
const PAGE = join(REPORT_PAGE, 'page')
const PAGE_BUNDLE = join(REPORT_PAGE, '..', 'dist', 'page.js')

// The page as one file that opens from disk: the bundle, stylesheet and data all inlined.
export class PageHtml {
  // The package's build script writes the bundle, so the report runs under Node as well as Bun.
  static build(data, bundleFile = PAGE_BUNDLE) {
    if (!existsSync(bundleFile))
      throw new Error("dist/page.js is missing: run the package's build script first")
    const script = readFileSync(bundleFile, 'utf8')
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
