---
created: 2026-12-15
updated: 2026-12-15
---

# The Runner And The Page

## Finding Each Tool

ToolPaths (Report, new) resolves each tool's bin once per run, before the steps are built (D11). Each lookup asks Node's resolver for the tool's package.json, from a starting file, then joins its bin entry to its folder.

| Tool              | Resolved from                   | Why there                                                           |
| ----------------- | ------------------------------- | ------------------------------------------------------------------- |
| fallow            | the package's own runner folder | the package pins it and parses its JSON (D2)                        |
| fallow-type-aware | the package's own runner folder | must match fallow's version exactly, which fallow's launcher checks |
| eslint            | the repo root's package.json    | it loads the repo's config and plugins (D2)                         |
| vitest            | the repo root's package.json    | it loads the repo's config and coverage provider (D2)               |

- A symlinked package resolves from its real path, under Bun and Node alike, so the package's lookups start inside scripts/code-health-report and never in the consuming repo. Checked with a scratch workspace on 2026-12-15: import.meta.url named the real path under both.
- fallow, fallow-type-aware, eslint and vitest each export or expose ./package.json; createRequire resolved all four from Tyto under Bun 1.3.13 and Node 22.20.0.
- A tool that does not resolve is null. The setup check reports it, and each step that is on and needs it fails with the note `<tool> is not installed in <root>` (D14).

The runner spawns each bin by its path, with no shell, as it spawns a bare tool name today. Each bin starts with `#!/usr/bin/env node`, so the tools run under Node whichever runtime runs the report, as they do today under bun run. That holds only while Bun runs without --bun, which would put a node shim pointing at Bun on the PATH; [03-package.md](03-package.md) gives Tyto's command. Vitest's v8 coverage needs Node, so this is required rather than chosen.

### The Type-Aware Companion

fallow's launcher looks for fallow-type-aware beside itself, then in the project root. Under Bun's isolated linker or pnpm, neither lookup finds the package's copy, and type-aware analysis turns off without failing. So each fallow step's environment sets FALLOW_TYPE_AWARE_BIN to the resolved fallow-type-aware.mjs, which the launcher takes as given (node_modules/fallow/scripts/run-binary.js:264). When it does not resolve, the variable is left unset and the launcher looks as it does today.

## The Step List

ReportSteps (Report, new) builds today's list from settings, dates, windows and tool paths, in today's order. What changes per step:

- coverage: `--coverage.reportsDirectory=<outDir>/coverage` joins the arguments (D9), and the step declares `<outDir>/coverage/coverage-final.json` as its output.
- fallow-health: with coverage able to run, unchanged, needing coverage. With coverage off, or missing Vitest or a coverage provider, no --coverage argument and no needs (D7, D14). Health does not need Vitest, so a repo without it still gets its complexity findings.
- eslint and eslint-html: `--config <eslintConfig>` only when it is set, and sourceRoot as the target in place of src.
- Every step: command is the resolved bin; disabledCondition is true when its switch is false, and report-page, which has none, always runs; outDir replaces reports; missing names the first thing it needs that did not resolve, else null. Coverage's missing is vitest, then the coverage provider.

The bin keeps the report-page step, since it reads the run's results map, and the run loop. runStep checks, in order: off records StepOutcomes.ofSwitchedOff(); a step with missing set records StepOutcomes.ofToolNotFound(step, root), which report-page, an in-process step with no command, never reaches; an unmet need records skipped, as today. classify gains one check: a step that exits 0 or with findings, but declared an output that does not exist, fails with `wrote no <output>`.

An off step's outcome is off, with ran false, fatal false and the note `switched off in report.config.mjs`. The page's existing not-run text then reads "Did not run. Step coverage off: switched off in report.config.mjs.", and priorities.md lists it under "Did not run". Neither needs a change.

## Checking The Setup

SetupFacts (Report, new) reads what a run depends on; ReportDoctor (Report, new) judges it into checks, each ok, off, warn or fail, with a fix for anything not ok (D14). Every run checks, after the config check and before anything is deleted.

| Check                  | ok when                                             | Otherwise, and the fix offered                                                                 |
| ---------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| fallow, eslint, vitest | the tool resolved                                   | off when every step running it is off; fail: add it to devDependencies, or switch its step off |
| coverage provider      | @vitest/coverage-v8 or -istanbul resolves from root | fail when coverage is on: add a provider                                                       |
| type-aware             | fallow-type-aware resolved                          | warn: fallow runs without type-aware analysis; reinstall the package                           |
| fallow config          | .fallowrc.json or .fallowrc.jsonc in root           | warn when a fallow step is on: fallow uses its defaults                                        |
| git                    | root is inside a git work tree                      | fail: churn and change counts need history; run from a checkout                                |
| node                   | node on the PATH, and not Bun                       | fail: the tools need Node; a Bun node means bun --bun, so drop it                              |
| page bundle            | dist/page.js exists                                 | fail: run the package's build script                                                           |

The node check spawns `node -p "process.versions.bun ?? ''"`: real Node prints an empty line, and Bun's shim under bun --bun prints its version, which is how Des-1 would have shown.

The checks are per tool, not per switch: a missing fallow is one fail, not seven. --doctor's Steps section is drawn from the settings and the tool checks rather than being checks of its own, so a normal run prints each missing tool once. ReportDoctor keeps examine and the rendering; ToolChecks and EnvironmentChecks hold the two sections' checks, to keep each file inside the size limit.

### A Normal Run

It prints only the warn and fail checks, one line each with its fix, under `Setup:`, then carries on. A fail costs the steps that depend on it, not the run: a step whose tool is missing records StepOutcomes.ofToolNotFound(step, root) and the others run, and fallow health runs without coverage when coverage cannot. Exit code and summary keep today's contract, so that step's failure exits 1 at the end.

### code-health-report --doctor

It runs every check and prints a full diagnosis, writing and deleting nothing:

- Config: whether report.config.mjs was found, then every setting with its value, marked default or set. Config problems are listed here; the remaining sections still print, without the step switches.
- Tools: fallow, fallow-type-aware, eslint, vitest and the coverage provider, each with its version and path, or missing with its fix.
- Steps: every switch, on or off, with the tool it needs and whether that resolved.
- Environment: node's version, or what is wrong with it; the git work tree's root; the fallow config used; the page bundle's path.

It exits 1 when any check fails or the config has a problem, else 0. Any argument other than --doctor prints `unknown argument <arg>; the only one is --doctor` and exits 1.

The doctor cannot see the Vitest config's reporters without loading it. A missing json reporter still shows as the coverage step failing with `wrote no <output>`, and the README names the cause.

## The Page Bundle

The package's build script bundles report-page/page/main.mjs into dist/page.js with the options Bun.build takes today (D10). bun build on the command line and Bun.build with the same options gave identical bytes on 2026-12-15. dist/ is ignored by git, built by Tyto's report script before every run, and built by prepack before npm pack.

PageHtml.build reads dist/page.js and stays otherwise as it is. A missing bundle throws `dist/page.js is missing: run the package's build script first`, which fails the report-page step with that note.

The bundle's file comments name report-page/ paths rather than scripts/report-page/ ones. That is the only difference in Tyto's index.html.

## The Source Root In The Page

PageData.build writes `sourceRoot` into the page data, from ReportInputs. The page reads it where it reads 'src' today:

| Site               | Today                      | New                                 |
| ------------------ | -------------------------- | ----------------------------------- |
| main.mjs:15-18     | 'src' in the opening state | data.sourceRoot                     |
| folder-tree.mjs:15 | buildFolder('src', ...)    | buildFolder(sourceRoot, ...)        |
| toolbar.mjs:97-98  | stops at 'src'             | stops at root.path, the tree's root |
| url-state.mjs:36   | path defaults to 'src'     | path defaults to data.sourceRoot    |

ScopeFiles walks sourceRoot and ChangeCounts passes it as the git pathspec, both from settings.

## Priorities Wording

| Line in priorities.md | Today                                                              | New                                                                         |
| --------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Generated             | Generated 2026-12-15 by bun run report.                            | Generated 2026-12-15 by code-health-report.                                 |
| Test files            | ...rather than receive it. The ESLint function-length...           | Ends after "rather than receive it."                                        |
| Re-ranking            | Fix a file whole, then run bun run report again: ...               | Fix a file whole, then run the report again: ...                            |
| The page              | reports/index.html shows the same findings...                      | index.html, beside this file, shows the same findings...                    |
| Score weights         | ..., unused 5, ESLint naming and loop rules 3, untested function 5 | ..., unused 5, untested function 5, ESLint rule no-restricted-syntax 3, ... |

The score line lists each configured rule as `ESLint rule <id> <weight>`, in the order the config gives them. With none configured, it ends at untested function 5.
