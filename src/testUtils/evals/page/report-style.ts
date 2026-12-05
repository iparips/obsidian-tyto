// The page's stylesheet, inlined so report.html opens on its own from disk.
export const REPORT_STYLE = `
body { font: 15px/1.5 -apple-system, system-ui, sans-serif; max-width: 1100px; margin: 2em auto; padding: 0 1em; color: #222; }
h1 { margin-bottom: 0.2em; }
.meta { color: #666; margin-top: 0; }
details { border: 1px solid #ddd; border-radius: 6px; margin: 0.5em 0; padding: 0.3em 0.8em; }
details.run { margin-left: 1em; }
summary { cursor: pointer; }
.verdict { display: inline-block; min-width: 4.5em; font-weight: 600; text-transform: uppercase; font-size: 0.8em; }
.pass > summary .verdict, .passed > summary .verdict { color: #1a7f37; }
.fail > summary .verdict, .failed > summary .verdict { color: #cf222e; }
.error > summary .verdict, .errored > summary .verdict { color: #9a6700; }
.case > summary .id { font-weight: 600; }
.rate, .issue { color: #666; margin-left: 0.8em; }
pre { background: #f6f8fa; padding: 0.6em; overflow-x: auto; white-space: pre-wrap; }
h3 { font-size: 1em; margin: 1em 0 0.3em; }
h4 { font-size: 0.9em; margin: 0.8em 0 0.3em; color: #444; }
blockquote { margin: 0.5em 0; padding-left: 0.8em; border-left: 3px solid #ccc; }
table { border-collapse: collapse; width: 100%; font-size: 0.9em; }
th, td { border: 1px solid #ddd; padding: 0.3em 0.5em; text-align: left; vertical-align: top; }
tr.broken td { background: #ffebe9; }
`
