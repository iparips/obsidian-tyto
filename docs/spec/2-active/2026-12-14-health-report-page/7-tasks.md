---
created: 2026-12-14
updated: 2026-12-14
---

# Build Order And Docs

## Build Order

Each commit leaves bun run test and bun run lint green on its own.

1. Tests under scripts: vite.config.mts:12's include gains 'scripts/\*\*/tests/\*.test.mjs'. Add categories.mjs, band.mjs, scope-files.mjs, change-counts.mjs and coverage-summary.mjs under scripts/report-page/, with their tests.
2. file-findings.mjs and tests/report-fixtures.mjs, with the FileFindings tests.
3. report-inputs.mjs and page-data.mjs, with their tests. Check PageData against today's real JSON once, by hand, in a scratch script outside the repo.
4. The page's pure modules: page/folder-tree.mjs, page/treemap-layout.mjs and page/page-state-repository.mjs, with page/tests/.
5. The panes, page/main.mjs and page/page.css; page-html.mjs with its escape tests; report-page-writer.mjs. Nothing calls them yet.
6. The step: the three edits to scripts/report.mjs in [design/2-overview.md](design/2-overview.md). Run bun run report and open reports/index.html.
7. Docs: the developer page text below.

## The Developer Page

docs/developer/3-code-health-report.md gains a section after Running It, and one line in What Each File Holds.

New section, Where To Start:

```markdown
## Where To Start

Open reports/index.html in a browser. It works from disk, with no server and no network.

- The tree on the left lists src's folders and files, each with its value in the chosen category. Sort it to put the worst first at each level.
- The map in the middle sizes each file by lines of code and colours it by the chosen category: grey, ochre from moderate, red from high. Lay a second category over it as hatching: sparse stripes at moderate, crosshatch at high. The legend states each category's levels.
- The panel on the right lists the findings for the selected folder or file, and a file's coverage with a link to its vitest page.
- Exclude test files is on when the page opens. Turned off, it adds tests and src/testUtils. ESLint and coverage do not cover tests, and say so.
- A category whose tool did not run says so rather than showing zero.

The categories are fallow's complexity, duplication, unused code, security and hotspots, ESLint's warnings, and commits per file in a churn window. The page's highest CRAP uses measured coverage; viz.html, which cannot take coverage, estimates it, so the two can disagree. Believe the page.
```

In What Each File Holds, a first line inside the text block:

```text
  index.html               the page to start from: every finding, by folder and file
```

In the same block, the logs line becomes:

```text
  logs/<step>.log          each step's stdout and stderr; report-page's holds its error's stack, if it failed
```

The opening paragraph's list of what the report writes stays as it is.

## The Earlier Spec's Step Table

docs/spec/2-active/2026-12-13-code-health-report/design/2-report-script.md:14 opens the step table. A row goes after eslint-html:

```markdown
| report-page | in process: ReportPageWriter.write, see 2026-12-14-health-report-page | |
```

The line above the table, Each spawns with stdin ignored, becomes: Each spawns with stdin ignored and its stdout and stderr written to reports/logs/<step>.log, except report-page, which runs in the script's process and writes only an error's stack to its log.

## Out Of Scope

- Making fallow's dead-code skip the page's own modules. page/main.mjs is reached only through Bun.build's entry string, so fallow lists the page modules as unused files. They sit outside src, so the page does not show them.
- Coverage of scripts/. The coverage include stays src, so the report's own code gets estimated CRAP from fallow, as report.mjs does today.
- A category per ESLint rule, per D2.

## References

- [2-requirements.md](2-requirements.md), [3-decisions.md](3-decisions.md)
- [../2026-12-13-code-health-report/design/2-report-script.md](../2026-12-13-code-health-report/design/2-report-script.md) - the step table and skip rules
- scripts/report.mjs:4 (imports), :106 (eslint-html, the step goes after), :231 (runStep), :241 (the runProcess call), :245 (classify), :258 (runProcess)
- vite.config.mts:12 (test include), :22 (coverage include)
- eslint.report.config.mjs:15 (the ignores that keep tests out of ESLint)
- reports/fallow/viz.html: the label rule, crap_max at 30 and 10, in its bundled script
- node_modules/fallow/types/output-contract.d.ts:1168 (ExceededThreshold)
