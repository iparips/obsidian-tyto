---
created: 2026-12-15
updated: 2026-12-15
---

# Unit Tests

One heading per production method the design changes or adds, with the test file each lands in. Tests follow scripts/report-page/tests: Vitest, a builder per input shape from report-fixtures.mjs or page-fixtures.mjs, plain objects in assertions.

- [2-scope.md](2-scope.md) - the guard, ScopeFiles, ReportInputs, ReportPageWriter and PageData
- [3-ranking.md](3-ranking.md) - FileFindings' over-limit ratio, FileRanking and ViolationRanking
- [4-details-pane.md](4-details-pane.md) - DetailsPane's tinted headings and ranked entries

## Fixture Changes

- page/tests/page-fixtures.mjs: aFileEntry gains defaulted findings and crap parameters, so a ranking test states the findings and CRAP its assertion turns on.
- tests/report-fixtures.mjs: aReportInputs is unchanged; scope entries stay plain objects with isTest.

## No Unit Test

- ReportPageWriter.write gains config and passes it through. It has no test today, being the in-process step's body, and the acceptance criteria's real run covers it.
- FolderTree.listFindings moves from DetailsPane unchanged; FileRanking's and DetailsPane's tests exercise it.
- The 41 lint fixes and the index exports change no behaviour. bun run lint is their check, and the existing suites import the same classes.
- page.css's tint rules are judged by eye, in 1-requirements/2-acceptance-criteria.md.
