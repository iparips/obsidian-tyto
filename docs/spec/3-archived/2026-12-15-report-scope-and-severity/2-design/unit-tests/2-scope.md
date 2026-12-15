---
created: 2026-12-15
updated: 2026-12-15
---

# Scope

## TEST_FILES Agreement

scripts/tests/test-files.test.mjs (new). It imports vite.config.mts, eslint.report.config.mjs and report.config.mjs, and finds eslint.report's test block by its tests/max-lines-per-function rule and its source block by its files, `src/**/*.{ts,tsx}`.

```text
NON_TEST_GLOBS: '**/*.d.ts' and 'src/**/*.d.ts'
vite.config.mts coverage exclude, less NON_TEST_GLOBS
  equals TEST_FILES
eslint.report.config.mjs
  test block's files equal TEST_FILES
  source block's ignores, less NON_TEST_GLOBS, equal TEST_FILES
report.config.mjs
  testFiles equals TEST_FILES
```

## ScopeFiles.isTest

scripts/report-page/tests/scope-files.test.mjs. The four cases on Tyto's hard-coded split go.

```javascript
isTest(path, testFiles):
  return testFiles.some((glob) => minimatch(path, glob))
```

```text
a path matching one of the globs
  is a test
a path matching none of them
  is not a test
```

The globs in the test are invented, src/**/spec/** for one, so the test shows the split comes from the setting rather than from Tyto's folders.

## ScopeFiles.list

scripts/report-page/tests/scope-files.test.mjs. The three cases on listing and counting stay, passing an empty testFiles.

```javascript
list(root, testFiles):
  every .ts and .tsx under src less .d.ts, sorted, each { path, lines, isTest: isTest(path, testFiles) }
```

```text
marks test files
  marks a file the globs match as a test, and one they miss as not
```

The existing "marks test files" case changes to pass globs, and gains the unmatched file.

## ReportInputs.read

scripts/report-page/tests/report-inputs.test.mjs. Both existing cases move to the object argument.

```javascript
read({ outcomes, windows, out, root, config }):
  scope: ScopeFiles.list(root, config.testFiles)
```

```text
config naming a tests glob
  marks the scope file it matches as a test
```

## PageData.isInCoverageScope, buildFile and buildCoverage

scripts/report-page/tests/page-data.test.mjs, through build, since buildFile is isInCoverageScope's one reader. The case at lines 87 to 95 becomes the first below.

```javascript
isInCoverageScope(file, coverage, root):
  return coverage !== null && join(root, file.path) in coverage
buildFile:
  inScope = isInCoverageScope(file, sources.coverage, root)
  crapMax = inScope ? sources.crap?.get(file.path) ?? null : null
  coverageHref = inScope ? `coverage/${file.path}.html` : null
buildCoverage:
  coverage null -> notRun
  file missing from coverage -> notInScope
  else CoverageSummary.build
```

```text
a file missing from coverage-final.json
  makes its coverage not in scope, with no href
  gives it no crap, and a complexity band of none, though file_scores holds CRAP 12 for it
a file coverage-final.json lists, though the scope marks it a test
  gives it its coverage and its href
```
