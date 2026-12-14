---
created: 2026-12-14
updated: 2026-12-14
---

# Report Side

Tests sit in scripts/report-page/tests/. Markers are in [1-index.md](1-index.md).

## Band (Report, new)

```text
ofValue(category, value)
  [y] value >= high: high
  [y] value >= moderate: moderate
  [y] else none
ofComplexity(count, crapMax)
  [y] count > 0 or crapMax >= 30: high
  [y] crapMax >= 10: moderate
  [y] else none
ofSecurity(severities)
  [y] any high or critical: high
  [y] any other: moderate
  [y] none: none
```

- band.test.mjs: ten tests, one per line above, crapMax 30 tested apart from a finding.

## ScopeFiles (Report, new)

```text
list(root)
  [y] walk src, keep .ts and .tsx, drop .d.ts
  [y] count non-blank lines
  [y] mark test files
isTest(path)
  [y] a tests segment
  [y] starts with src/testUtils/
  [y] else not a test
```

- scope-files.test.mjs: eight tests, against a temporary directory for list.

## ChangeCounts (Report, new)

```text
read(dates)
  [n] per window: git log, null when it exits non-zero
parse(log)
  [y] drop blank lines, count each path
```

- change-counts.test.mjs: four tests on parse. Gaps: read is I/O, checked by the changes acceptance check.

## CoverageSummary (Report, new)

```text
build(fileCoverage)
  [y] statements, branches, functions counted from s, b, f
  [y] lines: the highest hit count per statement start line
  [y] 0 of 0 is 100
combine(coverages)
  [y] sum covered and total per metric, then the percentage
```

- coverage-summary.test.mjs: five tests.

## FileFindings (Report, new)

```text
fromHealth
  [y] a finding per health finding, each limit named from summary
  [y] an exceeded it does not know is named as given
  [y] a finding per large function
  [y] an omitted array is empty
fromDupes
  [y] a finding per file in a group, listing the other instances
fromDeadCode
  [y] files with no line, exports and types by name, members as parent.member
fromSecurity, fromHotspots
  [y] one finding each, security grouped by severity
fromEslint
  [y] repo-relative path, grouped by rule, null rule as parse error
```

- file-findings.test.mjs: seventeen tests. Gaps: the omitted-array default is tested for large_functions alone.

## ReportInputs (Report, new)

```text
read(outcomes, windows, out, root)
  [y] a step that ran: parse its JSON
  [y] a step that failed or was skipped: null, even with its file present
  [i] a step missing from outcomes: status missing
```

- report-inputs.test.mjs: two tests. Gaps: a step absent from outcomes cannot happen once report.mjs runs every step first.

## PageData (Report, new)

```text
build(inputs, changes, root, dates)
  [y] scope files only, fixed cells by count and band
  [y] hotspots and changes per window, 0 when absent, notRun when null
  [y] coverage: notRun, notInScope for a test file, else the summary
  [y] href only when coverage ran and the file is not a test
  [y] crap with its label, null without a score
  [y] eslint notInScope for a test file
  [y] inputs gains a changes status per window
```

- page-data.test.mjs: thirteen tests. Gaps: a source file missing from coverage-final.json reads notInScope, untested; all 262 are present today.

## PageHtml (Report, new)

```text
escapeJson: [y] every < as <, round-trips through JSON.parse
escapeScript: [y] </script and </style closed off, other < kept
build: [n] Bun.build in memory, then render
```

- page-html.test.mjs: four tests. Gaps: build has no Bun under vitest; every run of bun run report exercises it.

## PriorityRanking (Report, new)

```text
rank(files)
  [y] test files and clean files left out
  [y] weight decides order
  [y] tie broken by path
  [y] rank and priority per file
score(file)
  [y] churn multiplier
  [y] style rules weighed lighter
  [y] findings ordered by weight, then line
getCommits(file)
  [n] no change count when git did not run: ranks on findings alone
```

- priority-ranking.test.mjs: seven tests.

## PrioritiesMarkdown (Report, new)

```text
render(data)
  [y] a not-run input named
  [y] repeats merged onto one line
  [y] priority sections, an empty one says None
  [y] file heading with score and facts
  [n] coverage not measured: worded, untested
```

- priorities-markdown.test.mjs: four tests. The real file was read after a full bun run report on 2026-12-14.

## CoverageGaps (Report, new)

```text
toFindings(coverage)
  [y] not run or not in scope: none
  [y] untested functions
  [y] low line coverage with runs
  [y] at the floor: none
```

- coverage-gaps.test.mjs: four tests. CoverageSummary's two gap finders have a test each in coverage-summary.test.mjs.
- PriorityRanking gained tests for ranking test files apart and for the untested-function weight; PrioritiesMarkdown one for the test part.
