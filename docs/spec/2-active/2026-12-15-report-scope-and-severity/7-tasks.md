---
created: 2026-12-15
updated: 2026-12-15
---

# Build Order

Seven commits, each leaving bun run test and bun run lint green. Run bun run test after each; never bun run verify, report or the evals, per 0-prompt-build.md.

1. One list of test globs. Add test-files.mjs; vite.config.mts and eslint.report.config.mjs import TEST_FILES; add scripts/tests/test-files.test.mjs, less its report.config.mjs case. The harness now gets coverage and source limits in the report, which nothing in the suite reads. [design/3-scope-setting.md](design/3-scope-setting.md).
2. The report setting. Add report.config.mjs; scripts/report.mjs passes it as config; ReportPageWriter.write and ReportInputs.read carry it; ScopeFiles takes testFiles. Add the guard's report.config.mjs case, and move the scope-files and report-inputs cases. [design/3-scope-setting.md](design/3-scope-setting.md).
3. Coverage scope from vitest. PageData.isInCoverageScope, and buildFile and buildCoverage read it. [design/3-scope-setting.md](design/3-scope-setting.md).
4. The harness as source in eslint.config.mjs, with the 41 fixes and the seven index exports, in one commit so lint never fails between them. Run bun run lint before committing, since bun run test does not catch an import-rule error. [design/5-lint-fixes.md](design/5-lint-fixes.md).
5. How far past the limit. FileFindings gives every finding overLimitRatio; expected findings in the file-findings tests gain it. [design/4-panel.md](design/4-panel.md).
6. The two rankings. FileRanking and ViolationRanking with their tests, read by nothing yet. aFileEntry gains its defaulted findings and crap. [design/4-panel.md](design/4-panel.md).
7. The panel draws them. DetailsPane and page.css, with details-pane.test.mjs; then the doc text in [design/6-docs.md](design/6-docs.md).

Where commit 4's lint run reports a count other than 41, a sibling build has moved imports since 2026-12-15: fix what it reports, by the same rules, and say so in the build review.
