# Code Health Report

bun run report runs coverage, fallow and a report-only lint over the repo, builds a page from their results, and writes everything under reports/, which git ignores. verify and lint do not run it. The Build workflow does, beside the build and never failing it.

## Running It

```bash
bun run report
```

- It takes 30 to 40 seconds, half of it the unit suite under coverage.
- It deletes reports/ first, so every file there comes from the run that just ended.
- It prints a summary table, one row per step, and writes the same table to reports/summary.txt.
- It exits 0 when every tool ran, findings or not. It exits 1 when a tool failed or a step was skipped because its input failed, and prints the last 20 lines of each failed step's log.
- A step that does not return within its timeout is stopped and counts as failed: 10 minutes for coverage, 2 for the rest.

## Where To Start

Open reports/index.html in a browser. It works from disk, with no server and no network. To fix things, start from reports/priorities.md instead.

- The tree on the left lists src's folders and files, each with its value in the chosen category. Sort it to put the worst first at each level.
- The map in the middle sizes each file by lines of code and colours it by the chosen category: grey, ochre from moderate, red from high. Lay a second category over it as hatching: sparse stripes at moderate, crosshatch at high. The legend states each category's levels.
- The panel on the right explains the selected folder or file's colour in each chosen category. A folder lists its files worst first: by band, then by the figure that set it. Each file shows those figures and its findings, worst group first. Every heading and figure that sets a colour is drawn in it. Coverage, with a link to the vitest page, and size follow.
- Report scope picks Source files, Test files or All files, and opens on Source files. report.config.mjs names the test files, from the globs in test-files.mjs: tests folders, src/testUtils less the eval harness, and *.eval.ts entry files. A file vitest leaves out of coverage-final.json says its coverage is not in scope. Highest CRAP colours a file only where coverage measured it, since fallow scores an unmeasured file as if no test ran it.
- A category whose tool did not run says so rather than showing zero.

The categories are fallow's complexity, duplication, unused code, security and hotspots, ESLint's warnings, and commits per file in a churn window. The page's highest CRAP uses measured coverage; viz.html, which cannot take coverage, estimates it, so the two can disagree. Believe the page.

## Churn Windows

Five windows, each dated once when the run starts. fallow's hotspots and the page's commit counts both take the same date, so a window means the same history to both.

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
  index.html               the page to start from: every finding, by folder and file
  priorities.md            the files to fix first, source then test, ranked, with each one's findings
  summary.txt              the table printed at the end, with each window's date
  logs/<step>.log          each step's stdout and stderr; report-page's holds its error's stack, if it failed
  coverage/                coverage-final.json, lcov.info, and the HTML report at index.html
  fallow/                  health, hotspots-<window>, dupes, dead-code, architecture: .md and .json
                           security.json, viz.html
  eslint/                  every warning from eslint.report.config.mjs: report.json, and report.html to browse
```

- Coverage covers src less the globs in test-files.mjs and declaration files, so the eval harness is measured as source. bun run test leaves coverage off.
- test-files.mjs at the repo root is Tyto's one list of test code. vite.config.mts, both ESLint configs and report.config.mjs import it. scripts/tests/test-files.test.mjs fails if vite.config.mts, eslint.report.config.mjs or report.config.mjs writes a test glob of its own.
- fallow health takes the measured coverage, so its change risk (CRAP) uses real figures. Every fallow command reads .fallowrc.jsonc at the repo root: it reports findings in src only, declares the eval harness's entry files, leaves function length to ESLint, and turns on type-aware analysis. It still analyses tests.
- viz.html is fallow's self-contained map of the module graph. Open it in a browser.
- eslint.report.config.mjs checks the code-generation skill's limits: 120 lines a file, 20 a function, one level of branching, plus complexity 10 and 4 parameters. It also flags loops, more than one class a file, parameter reassignment, Result and Verdict type names, and function-valued parameters and properties without the Fn suffix, other than on-prefixed props and a ref's current. Every rule is a warning. It lints test files too, the globs in test-files.mjs, at 240 lines a file, twice the source limit. There the function-length limit skips describe callbacks, which only group tests, and holds every it, hook and helper to 20 lines; scripts/eslint/function-length-outside-describe.mjs wraps ESLint's own rule to do it.

## Working From The Priorities

reports/priorities.md ranks source files by what their findings cost, raised by how often each file changed in the last quarter. It lists every file with a finding, source code first and then test code, each highest score first in three sections: Priority 1 to fix first, Priority 2 next, Priority 3 when passing. Each file lists its findings worst first, with the lines to start at. A source file also lists its coverage gaps: functions no test runs, and, under 80% of lines covered, every uncovered run of lines. Work down it from the top, fix a file whole, and run bun run report again to re-rank. The weights are stated at the top of the file.

## Reading It On GitHub

Every push to main and every pull request runs the report in the Build workflow's report job.

- The run's summary page shows priorities.md, so the ranking reads without a download.
- The code-health-report artefact holds the whole reports/ folder for 30 days. Download it, unzip it, and open index.html from disk.
- Findings never fail the job. A tool that fails does, and the report and artefact are still written from the tools that ran.

## What It Does Not Check

The report measures size, shape, duplication, dead code, coverage and churn. It does not judge naming, building blocks, where state changes, a folder's purpose or comments. A clean report is not full compliance with the code-generation skill.
