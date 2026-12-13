# Code Health Report

bun run report runs coverage, fallow, a report-only lint and CodeCharta's code city over the repo, and writes everything under reports/, which git ignores. It is local only: verify, lint and CI do not run it.

## Running It

```bash
bun run report
```

- It takes 30 to 40 seconds, half of it the unit suite under coverage.
- It deletes reports/ first, so every file there comes from the run that just ended.
- It prints a summary table, one row per step, and writes the same table to reports/summary.txt.
- It exits 0 when every tool ran, findings or not. It exits 1 when a tool failed or a step was skipped because its input failed, and prints the last 20 lines of each failed step's log.
- A step that does not return within its timeout is stopped and counts as failed: 10 minutes for coverage, 2 for the rest.

## Setting Up The City

The city needs Java 22 or newer, Node 22.19 or newer, and CodeCharta's ccsh, installed once per machine:

```bash
npm i -g codecharta-analysis@2.4.0
```

Without Java or ccsh the report skips every city step, names the reason in the summary, and runs the rest. A skipped city does not fail the run.

## Churn Windows

Five windows, each dated once when the run starts. fallow's hotspots and the git log behind each city map both take the same date, so a window means the same history to both.

| Window  | Starts                       |
| ------- | ---------------------------- |
| week    | 7 days before today          |
| month   | 1 month before today         |
| quarter | 3 months before today        |
| year    | 1 year before today          |
| all     | the date of the first commit |

## What Each File Holds

```text
reports/
  summary.txt              the table printed at the end, with each window's date
  logs/<step>.log          each step's stdout and stderr
  coverage/                coverage-final.json, lcov.info, and the HTML report at index.html
  fallow/                  health, hotspots-<window>, dupes, dead-code, architecture: .md and .json
                           security.json, viz.html
  eslint/                  every warning from eslint.report.config.mjs: report.json, and report.html to browse
  city/<window>.cc.json.gz one map per window
  city/work/               the per-tool maps, file list and git logs the maps are merged from
```

- Coverage covers src less tests folders, src/testUtils and declaration files. bun run test leaves coverage off.
- fallow health takes the measured coverage, so its change risk (CRAP) uses real figures. It runs as it comes, with no config, so it also analyses tests.
- viz.html is fallow's self-contained map of the module graph. Open it in a browser.
- eslint.report.config.mjs checks the code-generation skill's limits: 120 lines a file, 20 a function, one level of branching, plus complexity 10 and 4 parameters. It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix. Every rule is a warning.
- Each city map holds the same files as coverage, with size and complexity, line coverage, and the commits in its window.

## Opening A Map

1. Open the CodeCharta Web Studio at https://codecharta.com/visualization/app/index.html.
2. Load reports/city/<window>.cc.json.gz. The file is read in the browser.
3. Set area to rloc, height to max_complexity_per_function and colour to line_coverage.

A tall red building is complex code the tests do not reach. Set height or colour to number_of_commits to see where change concentrates in that window.

## What It Does Not Check

The report measures size, shape, duplication, dead code, coverage and churn. It does not judge naming, building blocks, where state changes, a folder's purpose or comments. A clean report is not full compliance with the code-generation skill.
