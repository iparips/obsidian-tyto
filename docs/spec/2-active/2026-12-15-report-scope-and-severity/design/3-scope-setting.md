---
created: 2026-12-15
updated: 2026-12-15
---

# Scope Setting

Tyto's test code is written once, in test-files.mjs at the repo root. Three consumers import it: vite.config.mts, eslint.report.config.mjs and report.config.mjs, the report's setting. eslint.config.mjs imports it for its two test-double blocks, per [5-lint-fixes.md](5-lint-fixes.md).

## The Globs

test-files.mjs (repo root, new): the globs, each with its file extensions so ESLint's files blocks match only what they lint.

```javascript
// Tyto's test code: coverage leaves it out, ESLint holds it to test limits, and the report
// files it under Test files. The eval harness under src/testUtils/evals is source.
export const TEST_FILES = [
  'src/**/tests/**/*.{ts,tsx}',
  'src/testUtils/*.{ts,tsx}',
  'src/testUtils/!(evals)/**/*.{ts,tsx}',
  'src/**/*.eval.ts',
]
```

- The extglob !(evals) keeps a new folder under src/testUtils test code by default. A new harness folder is source by default too.
- Checked on 2026-12-15 with a scratch vitest run: Vitest 4's coverage exclude honours the extglob, and left exactly the 75 harness source files in coverage-final.json. node-window.ts, the eval setup file, is among them.
- Checked the same day with a scratch ESLint config: flat config honours it in files and ignores alike.
- minimatch, already a dependency, honours it, so the report reads the globs as ESLint does.

## The Report Setting

report.config.mjs (repo root, new): what the report needs from the project it measures, as a plain configuration object. The form is D7's.

```javascript
import { TEST_FILES } from './test-files.mjs'

// What bun run report needs from the project it measures.
export default { testFiles: TEST_FILES }
```

scripts/report.mjs imports it as reportConfig and passes it to ReportPageWriter.write as config, at the one call site, lines 89 to 96.

## Changed Signatures

scripts/report-page/report-page-writer.mjs: write gains config, a report setting, and hands it to ReportInputs.read.

```javascript
static async write({ outcomes, dates, windows, out, root, config })
```

scripts/report-page/report-inputs.mjs: read takes one object, since a fifth positional argument passes the size limit and these five travel together. Its one caller is ReportPageWriter.write.

```javascript
static read({ outcomes, windows, out, root, config })
// scope: ScopeFiles.list(root, config.testFiles)
```

scripts/report-page/scope-files.mjs: list and isTest take the globs. isTest matches with minimatch, and the comment naming the coverage config's list goes.

```javascript
static list(root, testFiles)
static isTest(path, testFiles) // testFiles.some((glob) => minimatch(path, glob))
```

## Coverage Scope Comes From Vitest

scripts/report-page/page-data.mjs decides coverage scope by whether coverage-final.json lists the file, never by isTest. Vitest lists every file its include matches, run or not, at 0% where nothing ran it; a scratch run on 2026-12-15 showed 398 files listed with no test run.

```javascript
// PageData (existing), new static method
static isInCoverageScope(file, coverage, root) // coverage !== null && join(root, file.path) in coverage
```

- buildFile: crapMax is null for a file outside coverage scope, so neither the band nor the panel uses a CRAP no test run produced (D2). coverageHref is set only in coverage scope.
- buildCoverage: notInScope when the file is missing from coverage-final.json. The file.isTest test goes.
- Two readers of file.crap follow without change: priorities.md no longer prints highest CRAP for a test file, and the Coverage section's folder highest CRAP no longer picks a test file under All files.
- fallow scores a file missing from coverage as if nothing ran it: today's health.json scores 276 test files, such as a 63-line test at CRAP 21.8. So the CRAP dropped is always that artefact.

## The Configs Read The Module

- vite.config.mts line 23: exclude becomes [...TEST_FILES, '**/*.d.ts'].
- eslint.report.config.mjs line 46: TESTS becomes TEST_FILES, imported. Lines 51 and 59 read it unchanged.
- The harness thereby gets coverage, CRAP from measured coverage, and the source limits of 120 lines a file and 20 a function, per D5.

## The Guard

scripts/tests/test-files.test.mjs (new) loads both configs and the report setting, and asserts each one's test globs equal TEST_FILES. Globs about something else are named in the test and set aside: '**/*.d.ts' in vite's exclude, 'src/**/*.d.ts' in eslint.report's source ignores. Its cases are in [../unit-tests/1-index.md](../unit-tests/1-index.md).
