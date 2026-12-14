---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests

The data joining is what is tested. The panes, the bundle and the file writes are judged by hand, in 4-acceptance-criteria.md.

## How The Suite Picks Them Up

- Tests sit in scripts/report-page/tests/ and scripts/report-page/page/tests/, as name.test.mjs, beside the code under test as AGENTS.md asks.
- vite.config.mts:12's include gains 'scripts/\*\*/tests/\*.test.mjs', so bun run test and verify run them. The coverage include at :22 stays src.
- .mjs rather than .ts: tsconfig includes src only, and a .ts file outside it fails the lint's projectService.
- Fixtures are small objects built in each test with invented paths, src/alpha/one.ts. tests/report-fixtures.mjs (new) holds a builder per input shape: aHealth, aDupes, aDeadCode, aSecurity, anEslintReport, aFileCoverage, aHotspots.
- happy-dom stays the environment; nothing here touches the DOM.
- Each test imports describe, it and expect from vitest. The globals are not declared to ESLint for .mjs files, so without the import each is no-undef, and lint runs at --max-warnings 0.

## Not Unit Tested

Each is I/O around the tested modules, and a check in 4-acceptance-criteria.md exercises it.

- ChangeCounts.read: one git call per window; the changes check compares a count with git log.
- PageHtml.build and ReportPageWriter.write: Bun.build is absent under vitest's node; the page opening is their check.
- runInProcess and the changed runStep in scripts/report.mjs: the script runs every step on import, so a test cannot load it. The failed-tool and failed-coverage checks cover both paths.
- The panes and main.mjs: DOM drawing, judged by the drilling, resizing, sorting and toggle checks.

## Plans

- [2-report.md](2-report.md) - ScopeFiles, Band, ChangeCounts, CoverageSummary and FileFindings: each input read alone
- [3-page-data.md](3-page-data.md) - PageData, ReportInputs and PageHtml: the joining
- [4-page.md](4-page.md) - FolderTree, TreemapLayout and PageStateRepository, the page's pure modules
