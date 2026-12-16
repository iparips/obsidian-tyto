# Code Health Report

bun run report runs the code health report, scripts/code-health-report, over Tyto. Its [README](../../scripts/code-health-report/README.md) says what the report runs, what it writes and how to read the page. This page holds what is Tyto's: how it runs here, and the settings it runs with.

## Table of Contents

1. [Running It](#running-it)
2. [Tyto's Settings](#tytos-settings)
3. [Coverage](#coverage)
4. [fallow](#fallow)
5. [The ESLint Rules](#the-eslint-rules)
6. [Reading It On GitHub](#reading-it-on-github)
7. [What It Does Not Check](#what-it-does-not-check)

## Running It

```bash
bun run report
```

- It builds the page's script, then runs the report under Bun, writing reports/, which git ignores.
- Before pushing a branch, run `bun run report:branch`, which is `bun run report --base origin/main`. It needs CODE_HEALTH_RUBRIC_DIR exported once in your shell profile, naming agent-config's skills/code-generation.
- It takes 30 to 40 seconds, half of it the unit suite under coverage.
- verify and lint do not run it, but fail on every finding it would list: lint on the ESLint rules, verify on coverage and fallow too. The Build workflow runs it beside the build, never failing it.
- The report's own tests run in bun run test.
- `bun scripts/code-health-report/bin/code-health-report.mjs --doctor` checks Tyto's setup without running anything.

## Tyto's Settings

report.config.mjs sets three things; every other setting takes the package's default, which is Tyto's layout: src, its .ts and .tsx files less declarations, and reports/. eslintConfig's default, ESLint's own lookup, finds eslint.config.mjs, so the report lints with the config bun run lint runs.

- testFiles comes from test-files.mjs, Tyto's one list of test code: tests folders, src/testUtils less the eval harness, and *.eval.ts entry files. vite.config.mts, eslint.config.mjs and report.config.mjs import it, and scripts/tests/test-files.test.mjs fails if one writes a test glob of its own.
- eslintRuleWeights weighs @typescript-eslint/naming-convention and no-restricted-syntax at 3, as a rename or a one-statement rewrite.
- judgeSkipRules names, in the skill's words, the rules eslint.config.mjs checks, so the judge leaves them out. Add a line here when a rule is added there.

## Coverage

vite.config.mts measures src less the globs in test-files.mjs and declaration files, so the eval harness is measured as source. Its reporters are json, which the report reads, html, which the page links to, plus lcov and a text summary. The report names the folder, reports/coverage. bun run test leaves coverage off. bun run test:coverage turns it on, writing vitest's default folder, coverage/, then fails on any coverage finding the report would list, through the package's CoverageGate.

## fallow

The package brings its own fallow. Tyto keeps its own too, at its own pin, for bun run lint:fallow, which verify and the Build workflow run: dead code and health with coverage, then dupes and security, each failing on any finding. Both read .fallowrc.jsonc at the repo root: it reports findings in src only, declares the eval harness's entry files, leaves function length to ESLint, and turns on type-aware analysis. It still analyses tests, and ignores scripts/, which holds the package.

## The ESLint Rules

eslint.config.mjs checks the code-generation skill's limits over src: 120 lines a file, 20 a function, 60 for a .tsx component, one level of branching, plus complexity 10 and 4 parameters. It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix, other than on-prefixed props and a ref's current. Every rule is an error, and a site kept after review carries an eslint-disable comment saying why.

It lints test files too, at 240 lines a file, twice the source limit. There the function-length limit skips describe callbacks, which only group tests, and holds every it, hook and helper to 20 lines. scripts/eslint/function-length-outside-describe.mjs wraps ESLint's own rule to do it.

## Reading It On GitHub

Every push to main runs the whole-repo report in the Build workflow's report job. A pull request runs it against origin/main, judge included, signed in from the CLAUDE_CODE_OAUTH_TOKEN secret. That token comes from claude setup-token and lasts about a year: a 401 in logs/judge.log means it is time to make a new one. The Build issue agent runs the judge too, signed in from the same secret passed as JUDGE_CLAUDE_OAUTH_TOKEN.

- The run's summary page shows priorities.md, so the ranking reads without a download.
- The code-health-report artefact holds the whole reports/ folder for 30 days. Download it, unzip it, and open index.html from disk.
- Findings never fail the report job: the build job beside it fails on them instead. A tool that fails does fail it, and the report and artefact are still written from the tools that ran.

## What It Does Not Check

The report measures size, shape, duplication, dead code, coverage and churn. It does not judge naming, building blocks, where state changes, a folder's purpose or comments. A clean report is not full compliance with the code-generation skill. A branch run's judge reads changed lines against the skill's naming, block, state, comment and existing-file rules, and its findings are a model's: read each against the code.
