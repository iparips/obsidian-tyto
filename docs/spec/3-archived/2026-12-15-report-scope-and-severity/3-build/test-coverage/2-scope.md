---
created: 2026-12-15
updated: 2026-12-15
---

# Scope

## TEST_FILES Guard (Report Config, new)

```text
vite coverage exclude, less non-test globs
  [y] equals TEST_FILES
eslint.report test block files, and source block ignores less non-test globs
  [y] equal TEST_FILES
report.config.mjs testFiles
  [y] equals TEST_FILES
```

- scripts/tests/test-files.test.mjs: all four cases.

## ScopeFiles (Report Page)

### isTest

```text
isTest(path, testFiles)
  [y] a path matching one glob is a test
  [y] a path matching none is not
```

- scope-files.test.mjs: "is a test for a path matching one of the globs", "is not a test for a path matching none of them".

### list

```text
list(root, testFiles)
  [y] each file marked isTest by the globs
```

- scope-files.test.mjs: "marks a file the test globs match as a test, and one they miss as not".

Gaps: none.

## ReportInputs (Report Page)

### read

```text
read({ outcomes, windows, out, root, config })
  [y] scope from ScopeFiles.list(root, config.testFiles)
```

- report-inputs.test.mjs: "marks the scope file a config test glob matches as a test", and both existing cases in object form.

Gaps: none.

## PageData (Report Page)

### buildFile and isInCoverageScope

```text
inScope = coverage !== null and coverage lists the file
  [y] in scope: crapMax from file_scores, coverageHref set
  [y] missing from coverage: crapMax null, complexity band none, coverageHref null
  [i] coverage null: not in scope
```

- page-data.test.mjs: "gives a file missing from coverage-final.json no crap and no complexity band, whatever file_scores holds", "gives a file coverage-final.json lists its coverage and href, though the scope marks it a test", and the existing coverage-not-run case.

### buildCoverage

```text
  [y] coverage null: notRun
  [y] file missing: notInScope
  [y] else CoverageSummary.build
```

- page-data.test.mjs: "makes coverage not in scope, with no href, for a file missing from coverage-final.json", plus the src-file and coverage-not-run cases.

Gaps: none.
