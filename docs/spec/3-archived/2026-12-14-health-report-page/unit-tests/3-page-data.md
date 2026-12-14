---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Joining The Inputs

scripts/report-page/tests/. The per-source findings are in [2-report.md](2-report.md).

## PageData.build

The joining. A fixture with one source file, one test file and one file outside src, src/alpha/one.ts, src/alpha/tests/one.test.ts and scripts/x.mjs.

```text
every input ran
  lists the two src files and not scripts/x.mjs
  counts each category's findings into its cell with its band
  a src file gets its coverage and the href coverage/src/alpha/one.ts.html
  the test file's coverage and ESLint cells are not in scope, and it has no href
  a file absent from a window's hotspots scores 0
  a file the git log never names has 0 changes
  crap carries crap_max and the label for its level
  a file absent from file_scores has no crap
  inputs carries each step's outcome and note
a fallow step did not run
  its category's cells are not run in every file
  every other category is filled as normal
coverage did not run
  every coverage is not run, the src file's href is null, and complexity is not run with it
one window's git log failed
  that window's changes cells are not run and the others are filled
```

## ReportInputs.read

Against a temporary directory holding fixture JSON files.

```text
reads each input whose step ran
returns null for an input whose step failed or was skipped, even when its file exists
```

## PageHtml

### escapeJson, escapeScript

```text
escapeJson
  writes every < as \u003c
  JSON.parse of the result equals the input
escapeScript
  closes off </script and </style
  leaves any other < alone
```

### build, and ReportPageWriter.write

Not unit tested. build calls Bun.build, which vitest under node does not have, and write only reads, calls the tested modules in order and writes a file. The page opening and showing every pane, in 4-acceptance-criteria.md, is their check.
