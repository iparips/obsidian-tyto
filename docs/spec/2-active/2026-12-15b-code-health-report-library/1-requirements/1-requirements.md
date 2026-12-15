---
created: 2026-12-15
updated: 2026-12-15
---

# Code Health Report Library

## Motivation

bun run report runs coverage, fallow and a report-only ESLint, then joins their output into reports/index.html and reports/priorities.md. The page and the priorities file are what make the tools usable, and nothing about them is specific to Tyto beyond a handful of hard-coded assumptions. Other TypeScript repos want the same report without copying 2,800 lines of scripts.

2026-12-15-report-scope-and-severity moved the source and test split into report.config.mjs to prepare for this. The rest of the Tyto assumptions are still in the code, and the line between what the library owns and what a repo supplies has not been drawn.

Decisions are in [decisions/1-index.md](decisions/1-index.md), and the checks a person runs in [2-acceptance-criteria.md](2-acceptance-criteria.md).

## The Boundary

The library is a command a repo runs from its root. It reads one config file, runs the tools, and writes one output folder.

### What A Repo Supplies

- report.config.mjs at the repo root: the test globs (today's only setting), the source root and the globs in scope under it, and the output folder (D13).
- Its own tool configs: .fallowrc.jsonc, a Vitest config, and an ESLint config for the report, whose path report.config.mjs names.
- Vitest with a coverage provider, and ESLint, as its own dev dependencies. The library declares them as peer dependencies and runs the repo's install of each, since they load the repo's configs and plugins (D2).
- A git checkout, for the churn windows and commit counts.

### What The Library Owns

- fallow and fallow-type-aware, as its own dependencies pinned to the same version: it parses fallow's JSON, and the repo supplies only .fallowrc.jsonc (D2). The companion is needed whenever that config turns type-aware analysis on, as Tyto's does.
- The run: the step list, where coverage writes its JSON (D9), churn windows, timeouts, the outcome of each step, logs, summary.txt and the exit code.
- Reading each tool's JSON, and joining it per file into the page data.
- Categories, bands, the priority ranking and its default weights.
- The page's script and stylesheet, and the priorities file's wording.

### What It Writes

Today's reports/ tree, under the folder the config names: index.html, priorities.md, summary.txt, logs/, and each tool's own output. The exit code keeps today's contract: 0 when every tool ran, findings or not; 1 when a tool failed or a step it needed failed.

## In Scope

- Lift the remaining Tyto assumptions into config, each defaulting to today's value:
  - the src root in ScopeFiles, ChangeCounts and the page's tree, map, toolbar and URL state
  - the .ts and .tsx scope, less declarations
  - the reports folder in the runner, the readers and the priorities text
  - the ESLint step's config path and target folder
  - the two ESLint rules weighted at 3 in priority-ranking.mjs, which become Tyto's entries in the per-rule weights map (D6)
  - the coverage folder, set today in vite.config.mts: the library passes it to Vitest when it runs coverage, and the repo's own reporters, which must include json, stay in its config (D9)
- Let a repo switch steps off in report.config.mjs, one per tool command: coverage, each fallow command, ESLint. A step switched off is reported as off, not failed, and does not set the exit code (D5). Switching coverage off still runs fallow health, without coverage (D7).
- Word priorities.md for any repo: the command that regenerates it, and nothing about particular ESLint rules, such as today's note on describe callbacks, since the repo's config decides them (D4). ESLint weights per rule come from config, each rule not listed counting at the default 10 (D6).
- Run under Bun and Node: the page's script is bundled when the library is built, not by Bun.build at report time (D3). The bundle is generated before every run and every pack, so no run reads one older than the page's source (D10).
- Make it a self-contained package inside Tyto, importing nothing from Tyto, with a bin a repo runs and the dependencies above. Its tests keep running in bun run test. A separate repo comes later, when a second repo wants it (D1).
- Move Tyto onto it: bun run report calls the library, and Tyto keeps test-files.mjs, report.config.mjs, its tool configs, and its ESLint rules with scripts/eslint/function-length-outside-describe.mjs (D4). Tyto keeps its own fallow too, for the gate in 2026-12-14b-fixing-report-findings sub-spec 6; the two pins may differ.
- Rewrite docs/developer/3-code-health-report.md: what the library does moves to the library's README, and the Tyto doc keeps Tyto's settings.

## Out of Scope

- New categories, tools or page features. The page Tyto gets after the move is the page it has now.
- The CodeCharta export and model judge from 2026-12-10e-code-health-report.
- Languages fallow does not analyse.
- Publishing to npm, and versioning the package. Both come with the move to its own repo (D1).

## References

### Task

- scripts/report.mjs - open first: the runner, its steps and the outcomes map the page reads
- scripts/report-page/report-page-writer.mjs and report-inputs.mjs - the seam between runner and page, and the step names it reads
- scripts/report-page/scope-files.mjs, change-counts.mjs, page-html.mjs - the src root, the git call and the Bun.build call
- report.config.mjs, test-files.mjs, eslint.report.config.mjs, vite.config.mts - what Tyto supplies today, including the coverage folder

### Project

- [D7 of 2026-12-15-report-scope-and-severity](../../../3-archived/2026-12-15-report-scope-and-severity/2-design/10-decisions.md) - open when changing report.config.mjs: its form was chosen for a second repo to supply
- [2026-12-14b-fixing-report-findings](../../2026-12-14b-fixing-report-findings/index.md) - open when sequencing: active work that still edits the report's code

### Architecture

- [docs/developer/3-code-health-report.md](../../../../developer/3-code-health-report.md) - open when splitting the docs: what each output file holds and what each config sets
