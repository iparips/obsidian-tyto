---
created: 2026-12-13
updated: 2026-12-13
---

# The Report Script

scripts/report.mjs (new), run by bun, beside scripts/evals.mjs and in its style: node:child_process spawnSync, no dependencies. A Bun script rather than shell because three things it needs are not portable in shell: date arithmetic (BSD and GNU date differ), a per-step timeout (macOS has no timeout command), and parsing the Java version.

## Steps

In order. Each spawns with stdin ignored and its stdout and stderr written to reports/logs/<step>.log, except report-page, which runs in the script's process and writes only an error's stack to its log.

| Step                | Command                                                                                             | Needs          |
| ------------------- | --------------------------------------------------------------------------------------------------- | -------------- |
| coverage            | vitest run --coverage --no-watch                                                                    |                |
| fallow-health       | fallow health --coverage reports/coverage/coverage-final.json --since <all date>, Markdown and JSON | coverage       |
| fallow-hotspots-<w> | fallow health --hotspots --since <w date>, Markdown and JSON, once per window                       |                |
| fallow-dupes        | fallow dupes, Markdown and JSON                                                                     |                |
| fallow-dead-code    | fallow dead-code, Markdown and JSON                                                                 |                |
| fallow-architecture | fallow architecture, Markdown and JSON                                                              |                |
| fallow-security     | fallow security --format json                                                                       |                |
| fallow-viz          | fallow viz --out reports/fallow/viz.html --no-open                                                  |                |
| eslint              | eslint --config eslint.report.config.mjs --format json --output-file reports/eslint/report.json src |                |
| eslint-html         | the same with --format html --output-file reports/eslint/report.html                                |                |
| report-page         | in process: ReportPageWriter.write, see 2026-12-14-health-report-page                               |                |
| city-source         | ccsh unifiedparser src -e '/tests/,testUtils/,\.d\.ts$'                                             | city           |
| city-coverage       | ccsh coverageimport --format=lcov reports/coverage/lcov.info                                        | city, coverage |
| city-files          | git -c core.quotepath=off ls-files -- <scope>                                                       | city           |
| city-gitlog-<w>     | git -c core.quotepath=off log --numstat --raw --topo-order --reverse -m --since=<w date> -- <scope> | city           |
| city-churn-<w>      | ccsh gitlogparser log-scan --git-log <log> --repo-files <files> --silent                            | files, gitlog  |
| city-reroot-<w>     | ccsh modify <churn map> --set-root=/root/src                                                        | churn          |
| city-map-<w>        | ccsh merge <source map> <coverage map> <rerooted churn map> -o reports/city/<w>.cc.json             | all three      |

- Markdown and JSON means one run: --format markdown -o <name>.md --json-file <name>.json --quiet.
- Every fallow call takes --quiet, so its progress stays out of the log.
- fallow-health passes the all window's date so its hotspot and target sections cover the same history as hotspots-all, not fallow's default six months.
- fallow security offers no Markdown; it accepts human, json, sarif and two GitHub formats only.
- <scope> is the coverage scope as a pathspec: src ':(exclude,glob)src/**/tests/**' ':(exclude)src/testUtils' ':(exclude,glob)src/**/*.d.ts'. The unifiedparser -e list is the same scope as regexes, so all three maps hold the same 262 files.
- --set-root moves the churn map's src folder to its root. git paths start at the repo root, and the other two maps at src; unaligned, ccsh merge stops to ask a question on the terminal and never returns.

## Churn Windows

Named week, month, quarter, year and all, in that order. Each name appears in the step names, the fallow file names and the city map names.

- The script computes one ISO date per window at start: today less 7 days, 1 month, 3 months and 1 year, and for all the date of the first commit (git log --reverse --format=%as, first line).
- fallow --since and git log --since both take that date, so a window means the same history to both tools.
- The summary prints each window with its date.

## Telling A Failure From Findings

A step's outcome comes from its exit code, by tool.

| Tool              | 0   | 1             | 2 or more | Spawn error or timeout |
| ----------------- | --- | ------------- | --------- | ---------------------- |
| fallow            | ran | ran, findings | failed    | failed                 |
| ESLint            | ran | ran, findings | failed    | failed                 |
| Vitest, ccsh, git | ran | failed        | failed    | failed                 |

- fallow exits 1 when an error-severity finding trips its default gate, and 2 on an input or execution error, per its own exit-code table. Codes 3 and up belong to licence, cloud and runtime-coverage commands the report never runs.
- Every rule in the report config is at warn, so ESLint's 1 means an error-severity message all the same: a file that would not parse, or a disable comment naming a rule only the main config defines. Both land in report.json. ESLint's 2 is a config or crash error.
- A step whose input step failed is not run, and shows as skipped with the failed step named. Failing unit tests mean coverage fails, which skips fallow-health, city-coverage and every city-map.
- Timeouts: 10 minutes for coverage, 2 minutes for every other step. A timeout kills the step's whole process group, since ccsh is a shim that starts Java. Each step took under 25 seconds on Tyto; the timeout exists for a ccsh call that stops to ask a question.

## The City Preflight

Before city-source, the script checks two things and, if either fails, marks every city step skipped with the reason.

- Java 22 or newer: java -version exits 0 and its first line's quoted version has a major of 22 or more. macOS ships a java stub that exits 1 with no JDK, so presence on the path is not enough.
- ccsh is on the path: ccsh --version spawns and exits 0. Otherwise: ccsh not installed, with the install command from the developer page.

Java is checked first because ccsh --version also exits 1 when Java is missing, which would otherwise read as ccsh not installed.

A skipped city is not a failure: the run can still exit 0.

## Output

The script deletes reports/ first, so nothing from an earlier run passes for this one.

```text
reports/
  summary.txt              the table printed at the end
  logs/<step>.log          each step's stdout and stderr
  coverage/                coverage-final.json, lcov.info, the HTML report
  fallow/                  health, hotspots-<window>, dupes, dead-code, architecture: .md and .json
                           security.json, viz.html
  eslint/                  report.json, report.html
  city/<window>.cc.json.gz one map per window
  city/work/               the per-tool maps, file list and git logs the maps are merged from
```

The summary has one row per step: step, outcome (ran, ran with findings, failed, skipped), exit code, seconds, and a note naming the reason for a skip or failure. A failed step also prints the last 20 lines of its log. The script exits 1 when any step failed or was skipped for a failed input, and 0 otherwise.
