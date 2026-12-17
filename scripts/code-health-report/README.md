# Code Health Report

Runs coverage, fallow and ESLint over a repo, then joins their output into one page and a ranked list of files to fix. It runs from the repo root under Node or Bun, reads report.config.mjs, and writes one folder.

## Table of Contents

1. [What A Repo Supplies](#what-a-repo-supplies)
2. [Running It](#running-it)
3. [Checking The Setup](#checking-the-setup)
4. [report.config.mjs](#reportconfigmjs)
5. [What It Writes](#what-it-writes)
6. [Churn Windows](#churn-windows)
7. [Reading The Page](#reading-the-page)
8. [Working From priorities.md](#working-from-prioritiesmd)
9. [Gating On Coverage](#gating-on-coverage)
10. [Judging A Branch](#judging-a-branch)
11. [Building It](#building-it)

## What A Repo Supplies

- A git checkout: the churn windows and commit counts read its history.
- Vitest with a coverage provider, and ESLint, as its own dev dependencies. The report runs the repo's install of each, so they load its configs and plugins.
- In its Vitest config, coverage reporters including json, which the report reads, and html, which the page links to. The report sets the folder.
- A .fallowrc.jsonc, if fallow's defaults do not suit. fallow and fallow-type-aware come with this package.
- Node on the PATH, even under Bun: every tool's bin is a Node script. Under Bun, run the bin by path with plain bun; bun --bun makes every tool run under Bun, and Vitest's coverage then fails.
- report.config.mjs, optional, below.

## Running It

```bash
code-health-report
```

- It checks report.config.mjs first, and exits 1 on any problem, printing each, before touching anything.
- It then checks its setup and prints anything missing under Setup:, each with its fix. It carries on: only the steps that depend on a missing piece fail.
- It deletes the output folder, then runs each step in turn and prints a summary table, also written to summary.txt.
- It exits 0 when every step that is on ran, findings or not. It exits 1 when one failed or was skipped because its input failed, and prints the last 20 lines of each failed step's log.
- A step that does not return within its timeout is stopped and counts as failed: 10 minutes for coverage, 2 for the rest.
- `code-health-report --base <revision>` reports on a branch: the files changed since the merge base of HEAD and the revision, uncommitted and untracked files included. The tools still run over the whole repo; the page and priorities.md show only those files.
- A revision git finds no merge base for stops the run before anything is touched.

## Checking The Setup

```bash
code-health-report --doctor
```

It writes nothing. It prints the config with each setting marked default or set, every tool's version and path, every step on or off with the tool it needs, and the environment: Node, the git work tree, the fallow config and the page bundle. Anything wrong carries its fix. It exits 1 when a check fails or the config has a problem.

It cannot see Vitest's reporters. If coverage fails with "wrote no coverage-final.json", add json to the Vitest config's coverage reporters.

## report.config.mjs

A default-exported object. Every setting is optional; unknown ones are an error.

| Setting           | Default                       | What it sets                                                             |
| ----------------- | ----------------------------- | ------------------------------------------------------------------------ |
| sourceRoot        | 'src'                         | the folder the report walks, ESLint lints, git counts and the tree shows |
| sourceFiles       | ['**/*.{ts,tsx}']             | repo-relative globs for files in scope                                   |
| excludedFiles     | ['**/*.d.ts']                 | repo-relative globs taken out of scope                                   |
| testFiles         | ['**/*.{test,spec}.{ts,tsx}'] | repo-relative globs the page and ranking treat as tests                  |
| outDir            | 'reports'                     | the output folder, deleted at the start of every run                     |
| eslintConfig      | null, ESLint's own lookup     | the config both ESLint steps pass with --config                          |
| eslintRuleWeights | {}                            | a weight per ESLint rule id; any other rule weighs 10                    |
| steps             | every step on                 | false switches a step off                                                |

The step switches are coverage, fallow-health, fallow-hotspots, fallow-dupes, fallow-dead-code, fallow-architecture, fallow-security, fallow-viz and eslint. A step switched off shows as off, never fails the run, and the page says its category did not run. With coverage off, fallow health runs without it.

## What It Writes

```text
<outDir>/
  index.html          the page: every finding, by folder and file; opens from disk
  priorities.md       the files to fix first, source then test, ranked, with each one's findings
  summary.txt         the summary table, with each churn window's date
  logs/<step>.log     each step's output; report-page's holds its error's stack, if it failed
  coverage/           what the repo's coverage reporters write
  fallow/             health, hotspots-<window>, dupes, dead-code, architecture: .md and .json; security.json, viz.html
  eslint/             report.json, and report.html to browse
```

## Churn Windows

Each window is dated once at the start. fallow's hotspots and the page's commit counts take the same date.

| Window  | Starts                       |
| ------- | ---------------------------- |
| week    | 7 days before today          |
| month   | 1 month before today         |
| quarter | 3 months before today        |
| year    | 1 year before today          |
| all     | the date of the first commit |

## Reading The Page

- The tree lists sourceRoot's folders and files, each with its value in the chosen category. Sort it to put the worst first at each level.
- The map sizes each file by lines and colours it by the chosen category: grey, ochre from moderate, red from high. A second category lays over it as hatching.
- The panel explains the selected folder or file's colour, worst first, then its coverage, linked to Vitest's page, and its size.
- Report scope picks source, test or all files, from testFiles. Highest CRAP colours a file only where coverage measured it.
- A category whose step did not run says so rather than showing zero. viz.html estimates CRAP without coverage, so it can disagree with the page; believe the page.

## Working From priorities.md

It ranks files by what their findings cost, raised by a tenth for each commit in the last quarter. Source files come first, then test files, each in three sections: Priority 1 from a score of 100, Priority 2 from 30, Priority 3 below. Each file lists its findings worst first, with the lines to start at, and a source file its coverage gaps. The weights are stated at the top of the file. Fix a file whole, then run the report again.

## Gating On Coverage

```javascript
import { CoverageGate } from 'code-health-report/coverage-gate'

const gaps = CoverageGate.listGaps(coverageFinal, root)
```

The coverage findings the page would list, read from a parsed Vitest coverage-final.json, for a repo that fails its build on them. Each gap is { path, line, group, title, message }, its path relative to root and its title the function's name, or null. The rule is the page's: a function no test runs, and a file under 80 percent of lines.

## Building It

The page's script is bundled into dist/page.js by `bun run build` in this folder, and by prepack before npm pack. The report reads it from there and fails its page step if it is missing.
