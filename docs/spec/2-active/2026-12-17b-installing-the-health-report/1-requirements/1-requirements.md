---
created: 2026-12-17
updated: 2026-12-17
---

# Installing The Code Health Report From Its Own Repo

## Motivation

The code that bun run report runs lives in this repo, as the workspace package scripts/code-health-report. On 2026-12-17 it was copied, with its history, to [tyto-code-health-js](https://github.com/iparips/tyto-code-health-js) and released there as tyto-code-health 0.1.0, so that other repos can install it.

Two copies now exist, and a fix to one misses the other. Tyto drops its own and installs the release. Its report must come out the same.

## In Scope

One commit on main. Line numbers are as of 73321bd.

### Code And Config

1. Keep the baseline before changing anything. Tyto's report is empty when verify passes, so plant a file with findings, src/planted.ts, per [2-acceptance-criteria.md](2-acceptance-criteria.md) § Setup. Run bun run report, copy reports/priorities.md and reports/summary.txt outside the repo, then delete the planted file.
2. Delete scripts/code-health-report/.
3. In package.json, delete the workspaces entry (lines 7-9) and the code-health-report dev dependency (line 38).
4. In package.json line 25, set the report script to `bun node_modules/tyto-code-health/bin/tyto-code-health.mjs`. The build step goes, since the page's script ships built in the package.
5. Run `bun add -d github:iparips/tyto-code-health-js#0.1.0`, which adds the dependency and rewrites bun.lock.
6. In scripts/coverage-gate.mjs line 4, import CoverageGate (tyto-code-health) from tyto-code-health/coverage-gate.
7. Delete the scripts/code-health-report/dist/ line from eslint.config.mjs (line 65) and from .gitignore (line 24).

### docs/developer/3-code-health-report.md

- Line 3, first two sentences: "bun run report runs the code health report, the tyto-code-health package, over Tyto. Its [README](https://github.com/iparips/tyto-code-health-js#readme) says what the report runs, what it writes and how to read the page." The rest stays.
- Line 21: "It runs the installed package's bin under Bun, writing reports/, which git ignores. The page's script comes built in the package."
- Line 25: "The report's own tests run in its own repo, tyto-code-health-js."
- Line 26: "`bun run report --doctor` checks Tyto's setup without running anything."
- A new bullet after line 26: "package.json pins a release tag, github:iparips/tyto-code-health-js#0.1.0. To take a later release, change the tag and run bun install."
- Line 41, last sentence: "It still analyses tests, and ignores scripts/."

### What Stays

- The report script names the bin by path, under plain bun, so Bun still runs the report as it does now. Calling tyto-code-health by name would run it under Node.
- report:branch, which calls report, and the Build workflow, whose report job calls the same script.
- bunfig.toml's hoisted linker. Removing it would move every other dependency in node_modules.
- fallow and fallow-type-aware in devDependencies, for bun run lint:fallow. Both are at 3.57.0, the package's own pin, so one copy installs.
- The scripts/\*\*/tests/\*.test.mjs include in vite.config.mts, which Tyto's own script tests use.

## Out of Scope

- The code-health-report artefact name in .github/workflows/build.yml line 153 and line 54 of the report doc. It names a CI download, not the package.

## Prerequisites and Blockers

- tyto-code-health 0.1.0: released 2026-12-17, tag at 01800d1, in a public repo. A scratch install from the tag held dist/page.js.

## References

### Task

- package.json - open first: the workspace entry, the report script and the dependency
- docs/developer/3-code-health-report.md - open when rewriting its lines
- scripts/coverage-gate.mjs - open when changing the import: bun run test:coverage fails the build through it

### Project

- [The library's extraction spec](../../../../../../tyto-code-health-js/docs/spec/3-archived/2026-12-16-extracting-the-library/index.md), in a checkout of tyto-code-health-js beside this repo - open when a choice here looks arbitrary: its decisions D1 to D6 cover the git tag, the names and the report's generated line

### Architecture

- [The package's README](https://github.com/iparips/tyto-code-health-js#readme) - open when a run fails: what the repo supplies, and how --doctor reports it
