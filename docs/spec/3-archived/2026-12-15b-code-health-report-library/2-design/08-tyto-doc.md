---
created: 2026-12-15
updated: 2026-12-15
---

# Tyto's Report Doc

docs/developer/3-code-health-report.md, replaced in full. What the report does moves to the package README ([07-readme.md](07-readme.md)); this keeps how Tyto runs it and Tyto's settings. CONTRIBUTING.md:33's description becomes: `running bun run report, Tyto's report settings, and where the report's own README is`.

The built file adds a table of contents, since it has more than six sections. The built page also links the README.

````markdown
# Code Health Report

bun run report runs the code health report, scripts/code-health-report, over Tyto. Its README says what the report runs, what it writes and how to read the page. This page holds what is Tyto's: how it runs here, and the settings it runs with.

## Running It

```bash
bun run report
```

- It builds the page's script, then runs the report under Bun, writing reports/, which git ignores.
- It takes 30 to 40 seconds, half of it the unit suite under coverage.
- verify and lint do not run it. The Build workflow does, beside the build and never failing it.
- The report's own tests run in bun run test.
- `bun scripts/code-health-report/bin/code-health-report.mjs --doctor` checks Tyto's setup without running anything.

## Tyto's Settings

report.config.mjs sets three things; every other setting takes the package's default, which is Tyto's layout: src, its .ts and .tsx files less declarations, and reports/.

- testFiles comes from test-files.mjs, Tyto's one list of test code: tests folders, src/testUtils less the eval harness, and *.eval.ts entry files. vite.config.mts, both ESLint configs and report.config.mjs import it, and scripts/tests/test-files.test.mjs fails if one writes a test glob of its own.
- eslintConfig is eslint.report.config.mjs, below.
- eslintRuleWeights weighs @typescript-eslint/naming-convention and no-restricted-syntax at 3, as a rename or a one-statement rewrite.

## Coverage

vite.config.mts measures src less the globs in test-files.mjs and declaration files, so the eval harness is measured as source. Its reporters are json, which the report reads, html, which the page links to, plus lcov and a text summary. The report names the folder, reports/coverage. bun run test leaves coverage off.

## fallow

The package brings its own fallow. Tyto keeps its own too, at its own pin, for the gate the fixing-report-findings spec adds. Both read .fallowrc.jsonc at the repo root: it reports findings in src only, declares the eval harness's entry files, leaves function length to ESLint, and turns on type-aware analysis. It still analyses tests, and ignores scripts/, which holds the package.

## The Report's ESLint Rules

eslint.report.config.mjs checks the code-generation skill's limits: 120 lines a file, 20 a function, one level of branching, plus complexity 10 and 4 parameters. It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix, other than on-prefixed props and a ref's current. Every rule is a warning.

It lints test files too, at 240 lines a file, twice the source limit. There the function-length limit skips describe callbacks, which only group tests, and holds every it, hook and helper to 20 lines. scripts/eslint/function-length-outside-describe.mjs wraps ESLint's own rule to do it.

## Reading It On GitHub

Every push to main and every pull request runs the report in the Build workflow's report job.

- The run's summary page shows priorities.md, so the ranking reads without a download.
- The code-health-report artefact holds the whole reports/ folder for 30 days. Download it, unzip it, and open index.html from disk.
- Findings never fail the job. A tool that fails does, and the report and artefact are still written from the tools that ran.

## What It Does Not Check

The report measures size, shape, duplication, dead code, coverage and churn. It does not judge naming, building blocks, where state changes, a folder's purpose or comments. A clean report is not full compliance with the code-generation skill.
````
