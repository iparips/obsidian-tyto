---
created: 2026-12-10
updated: 2026-12-10
---

# A Unified Tool

No free tool shows every dimension wanted in one place. fallow comes closest but knows nothing of the skill's rules and draws no city; CodeCharta draws the city but checks nothing. A small tool of Tyto's own can run the rest as collectors and own the one report.

## Shape

Collectors feed one data model, and views read only the model. Adding a check is a new collector; adding a view never touches a collector.

| Layer      | Holds                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- |
| Collectors | Vitest coverage, fallow JSON, ESLint JSON, git log per window, folder counts, judge verdicts                              |
| Model      | one JSON file: per folder, per file, per function; each metric and finding tagged with source and deterministic or judged |
| Views      | a Markdown summary, a self-contained HTML page, a cc.json for CodeCharta                                                  |

Every collector reads a file a tool already writes, so the tool itself parses JSON and git output and runs no analysis.

## The model's one rule

A finding is the same record whatever produced it: rule, location, severity, message, source, and whether a model judged it. That is what makes the views unified, since a table or a city colours by finding count without knowing which tool found it.

## Views

- Markdown summary: worst files by each dimension, rule breaks by rule, change since the last report. Readable in a pull request or in the terminal.
- HTML page, one file with no server: a flat treemap of packages with file overlays, laid out in [12-treemap-view.md](12-treemap-view.md).
- cc.json export, so CodeCharta stays available for its 3D city, deltas and temporal coupling without the tool reimplementing them.

## Three options

1. Glue only. Scripts merge every collector's output into CSV, and CodeCharta is the view. Smallest build, but findings show only as counts and the view needs Java.
2. Tyto's own report, in scripts/. The collectors, model and views above, for this repo only. Medium build; the HTML view is most of the work.
3. A standalone open source tool. The same design, configurable for any TS repo, published to npm. Largest build: configuration, documentation and other people's codebases.

Recommended: option 2, with the cc.json export so the city still comes free. Option 3 is option 2 with a config file and a README; it can follow once the report has earned its keep here.

## Where it sits in the build

- bun run report runs the deterministic collectors and writes the model and views to a gitignored reports folder.
- The judge is a separate command, run by hand; the report reads its cached verdicts when they exist and marks them stale when the code has moved on.
- verify stays as it is unless the requirements decide some finding should fail it.

## Open questions

1. Which views are wanted first: Markdown, HTML, or the cc.json export alone?
2. 2D treemap or 3D city for the HTML view?
3. Does the report keep history, so a view can show change since the last run or across releases?
4. Should the tool live in scripts/, or as its own package from the start?
