---
created: 2026-12-15
updated: 2026-12-15
---

# Report Scope From Config, And A Panel That Explains The Colour

## Motivation

The report page colours cells the details panel cannot account for. src/testUtils/evals/run/turn-driver.ts shows ochre under Complexity and coverage, while the panel says "Nothing found." The colour comes from its highest CRAP, 10.4, and the panel shows CRAP only in the Coverage section, which a test file skips.

That CRAP is itself an artefact. The report treats all of src/testUtils as test code, so coverage excludes it, and fallow scores every function there as if no test ran it. The eval harness is not test code: 75 files under src/testUtils/evals are code with unit tests of their own, and should be measured like source.

The split between source and test is hard-coded in ScopeFiles.isTest (report page) and repeated in vite.config.mts, eslint.report.config.mjs and eslint.config.mjs. The report is to be extracted into a library of its own next, so the split has to come from configuration a project supplies, not from Tyto's folder names in the report's code.

## In Scope

- The report learns which files are test code from a setting the project supplies, per D1. Nothing under scripts/report-page names Tyto's test folders.
- A file's coverage scope is read from vitest's output: a file listed in coverage-final.json is in scope, any other is not.
- Tyto defines its test code once, in one module of globs: tests folders, src/testUtils less the harness source, and *.eval.ts. vite.config.mts's coverage exclude, eslint.report.config.mjs's test block and the report's setting read it. A unit test fails if either config marks a file as test code that the module does not, or misses one it does. Globs with another role, such as Vitest's test include or eslint.config.mjs's import-rule ignore, are outside it.
- The eval harness becomes source: every file under src/testUtils/evals except tests folders and the *.eval.ts entry files. It gets coverage, CRAP from measured coverage, and the source ESLint limits, per D5.
- In eslint.config.mjs too, the harness loses the src/testUtils exemptions from the package-import rule and the two test-double type rules, per D6. This spec fixes the 41 errors that brings, 40 of them deep imports, in the same build.
- The Complexity and coverage band uses CRAP only for a file in coverage scope, per D2.
- For a folder, the details panel lists its files worst first, and each file shows the figures that set its colour, per D3. A cell that is coloured always has a matching entry in the panel.
- For a file, the panel lists its violations worst first, grouped as the tool groups them: by the band each group alone sets, the tool's severity where it gives one, then how far past its limit each one is, per D8.
- Every panel heading whose figure feeds a cell's colour is drawn in that colour, so the panel and the map match at a glance.
- docs/developer/3-code-health-report.md describes the new scope rule and the panel.
- The knock-on to 2026-12-14b-fixing-report-findings is settled before the user reviews sub-spec 5's design, per D4.

## Out Of Scope

- Extracting the report into a library, including the other Tyto assumptions in scripts/report-page, such as the src root and the reports folder. This spec removes only the test split.
- Fixing the findings the harness gains as source: file length, function length and coverage gaps. Sub-spec 5 of 2026-12-14b-fixing-report-findings owns them, per D4.

## References

### Task

- scripts/report-page/scope-files.mjs - open first: isTest is the hard-coded split this spec replaces
- scripts/report-page/page/details-pane.mjs - open when changing the panel: file order and what each file entry shows
- scripts/report-page/band.mjs and scripts/report-page/page-data.mjs - open when changing what sets a Complexity and coverage band
- vite.config.mts, eslint.report.config.mjs, eslint.config.mjs - open when moving the test globs into one module
- scripts/report-page/priority-ranking.mjs - open when checking the source and test rankings in priorities.md follow the new split

### Project

- [../../../3-archived/2026-12-14b-fixing-report-findings/2-sub-specs/5-eval-harness/1-design/07-findings-ledger.md](../../../3-archived/2026-12-14b-fixing-report-findings/2-sub-specs/5-eval-harness/1-design/07-findings-ledger.md) - open when settling D4: the harness findings designed against test limits
- [../../../3-archived/2026-12-14-health-report-page/2-requirements.md](../../../3-archived/2026-12-14-health-report-page/2-requirements.md) - open when changing the page: the behaviour this spec amends

### Architecture

- [../../../../developer/3-code-health-report.md](../../../../developer/3-code-health-report.md) - open when checking what each tool measures and over which files
