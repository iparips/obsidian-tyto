---
created: 2026-12-15
updated: 2026-12-15
---

# Unit Tests: Code Health Report Library

The plan per production method the design adds or changes. Every test file sits in a tests/ folder beside its subject, as scripts/report-page/tests does today, and moves with it into the package. Tests that move unchanged are not listed.

- [2-config.md](2-config.md) - ReportConfig, in runner/tests
- [3-runner.md](3-runner.md) - ToolPaths, StepOutcomes and ReportSteps, in runner/tests
- [4-ranking.md](4-ranking.md) - FindingWeights, PriorityRanking and PrioritiesMarkdown, in report-page/tests
- [5-report-page.md](5-report-page.md) - ScopeFiles, ChangeCounts, ReportInputs, PageData and PageHtml, in report-page/tests
- [6-page.md](6-page.md) - FolderTree, Toolbar and UrlState, in report-page/page/tests
- [7-doctor.md](7-doctor.md) - ToolPaths.findPackage, SetupFacts and ReportDoctor, in runner/tests

## Shape

- Temporary folders through mkdtempSync, as scope-files.test.mjs and report-inputs.test.mjs do. Nothing writes inside the repo.
- Inputs built inline or through report-fixtures.mjs and page-fixtures.mjs; no new fake.
- The bin and ReportPageWriter stay untested, as scripts/report.mjs and the writer are today. What they decide moves into the classes above.
