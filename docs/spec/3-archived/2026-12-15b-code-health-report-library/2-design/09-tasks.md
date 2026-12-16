---
created: 2026-12-15
updated: 2026-12-15
---

# Build Order

Seven commits, each leaving bun run test, lint and typecheck green. Line numbers are as read on 2026-12-15, before commit 1 moves the files; after it, the same lines sit under scripts/code-health-report.

## 1. Move The Report Into A Workspace Package

- git mv scripts/report-page to scripts/code-health-report/report-page, and scripts/report.mjs to scripts/code-health-report/bin/code-health-report.mjs, adding the node shebang.
- The bin loads report.config.mjs from process.cwd() by dynamic import in place of the static import at scripts/report.mjs:5, still reading only testFiles.
- package.json for the package, per [03-package.md](03-package.md), less the build and prepack scripts. Tyto's package.json:19 report script becomes `bun scripts/code-health-report/bin/code-health-report.mjs`; workspaces and the devDependency join it.
- bunfig.toml, then bun install. vite.config.mts:13 and .fallowrc.jsonc:6 already cover scripts/**.
- Behaviour unchanged: Bun.build still runs, from the moved path.

## 2. Load, Check And Default The Config

- ReportConfig, runner/tests/report-config.test.mjs and its two fixtures.
- The bin loads, prints problems and exits 1 before rmSync at scripts/report.mjs:22; OUT at :8 becomes settings.outDir.
- Tyto's report.config.mjs gains eslintConfig and eslintRuleWeights, which later commits read.

## 3. Build The Page Bundle Ahead Of The Run

- The package's build and prepack scripts; PageHtml.build at page-html.mjs:9-19 reads dist/page.js.
- Tyto's report script gains the build first; .gitignore and eslint.config.mjs:14 gain dist.
- page-html.test.mjs gains the two bundle cases.

## 4. Resolve Tools, Check The Setup, Build Steps, Switch Steps Off

- ToolPaths, SetupFacts, ReportDoctor, StepOutcomes and ReportSteps, each with its test file.
- The bin reads --doctor; it prints the setup lines after the config check and before rmSync, or the full diagnosis and exits, per [05-runner-and-page.md](05-runner-and-page.md).
- The bin: buildSteps, eslint and fallow at scripts/report.mjs:50-118 leave for ReportSteps; classify at :133 for StepOutcomes; runStep at :120 gains the off and not-found checks; runProcess spawns step.command with step.env at :162.
- ESLint's hard-coded config and src at :105 come from settings; fallow-health's need at :62 depends on coverage being on.
- vite.config.mts:26 reportsDirectory goes, and the comment above coverage changes.

## 5. Read The Source Root From Config

- ScopeFiles.list at scope-files.mjs:10-12, ChangeCounts at change-counts.mjs:5, :11 and :23, ReportInputs at report-inputs.mjs:36, PageData.build at page-data.mjs:14-21, and ReportPageWriter at report-page-writer.mjs:12-14.
- The page: main.mjs:15-18, folder-tree.mjs:15, toolbar.mjs:97-98, url-state.mjs:36. FolderTree.build's callers each pass data.sourceRoot: map-pane.mjs:40, tree-pane.mjs:14, url-state.mjs:53, details-pane.mjs:18 and toolbar.mjs:85; test calls in the folder-tree, treemap-layout and details-pane tests pass 'src'.
- Tests per [unit-tests/5-report-page.md](unit-tests/5-report-page.md) and [unit-tests/6-page.md](unit-tests/6-page.md), toolbar.test.mjs among them.

## 6. Weigh ESLint Rules From Config, And Reword priorities.md

- FindingWeights and its test; WEIGHTS and LIGHT_FINDINGS leave priority-ranking.mjs:3-23, and weigh at :61-66 goes.
- PriorityRanking.rank and score at :36 and :53 take weights; PrioritiesMarkdown at priorities-markdown.mjs:16-60 takes them and changes the wording per [05-runner-and-page.md](05-runner-and-page.md).
- ReportPageWriter builds FindingWeights from config.

## 7. Write The Docs

- scripts/code-health-report/README.md per [07-readme.md](07-readme.md).
- docs/developer/3-code-health-report.md replaced, and CONTRIBUTING.md:33 reworded, per [08-tyto-doc.md](08-tyto-doc.md).

## Check By Hand After Commit 7

The acceptance criteria in [../1-requirements/2-acceptance-criteria.md](../1-requirements/2-acceptance-criteria.md), starting with Tyto's page against one kept from before commit 1. bun run report deletes reports/, so check first that no other session is reading it.
