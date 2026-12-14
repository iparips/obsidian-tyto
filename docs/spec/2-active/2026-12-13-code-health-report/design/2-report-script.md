---
created: 2026-12-13
updated: 2026-12-13
---

# The Report Script

scripts/report.mjs (new), run by bun, beside scripts/evals.mjs and in its style: node:child_process spawnSync, no dependencies. A Bun script rather than shell because two things it needs are not portable in shell: date arithmetic (BSD and GNU date differ) and a per-step timeout (macOS has no timeout command).

## Steps

In order. Each spawns with stdin ignored and its stdout and stderr written to reports/logs/<step>.log, except report-page, which runs in the script's process and writes only an error's stack to its log.

| Step                | Command                                                                                             | Needs    |
| ------------------- | --------------------------------------------------------------------------------------------------- | -------- |
| coverage            | vitest run --coverage --no-watch                                                                    |          |
| fallow-health       | fallow health --coverage reports/coverage/coverage-final.json --since <all date>, Markdown and JSON | coverage |
| fallow-hotspots-<w> | fallow health --hotspots --since <w date>, Markdown and JSON, once per window                       |          |
| fallow-dupes        | fallow dupes, Markdown and JSON                                                                     |          |
| fallow-dead-code    | fallow dead-code, Markdown and JSON                                                                 |          |
| fallow-architecture | fallow architecture, Markdown and JSON                                                              |          |
| fallow-security     | fallow security --format json                                                                       |          |
| fallow-viz          | fallow viz --out reports/fallow/viz.html --no-open                                                  |          |
| eslint              | eslint --config eslint.report.config.mjs --format json --output-file reports/eslint/report.json src |          |
| eslint-html         | the same with --format html --output-file reports/eslint/report.html                                |          |
| report-page         | in process: ReportPageWriter.write, see 2026-12-14-health-report-page                               |          |

- Markdown and JSON means one run: --format markdown -o <name>.md --json-file <name>.json --quiet.
- Every fallow call takes --quiet, so its progress stays out of the log.
- fallow-health passes the all window's date so its hotspot and target sections cover the same history as hotspots-all, not fallow's default six months.
- fallow security offers no Markdown; it accepts human, json, sarif and two GitHub formats only.

## Churn Windows

Named week, month, quarter, year and all, in that order. Each name appears in the step names and the fallow file names.

- The script computes one ISO date per window at start: today less 7 days, 1 month, 3 months and 1 year, and for all the date of the first commit (git log --reverse --format=%as, first line).
- fallow --since and git log --since both take that date, so a window means the same history to both tools.
- The summary prints each window with its date.

## Telling A Failure From Findings

A step's outcome comes from its exit code, by tool.

| Tool        | 0   | 1             | 2 or more | Spawn error or timeout |
| ----------- | --- | ------------- | --------- | ---------------------- |
| fallow      | ran | ran, findings | failed    | failed                 |
| ESLint      | ran | ran, findings | failed    | failed                 |
| Vitest, git | ran | failed        | failed    | failed                 |

- fallow exits 1 when an error-severity finding trips its default gate, and 2 on an input or execution error, per its own exit-code table. Codes 3 and up belong to licence, cloud and runtime-coverage commands the report never runs.
- Every rule in the report config is at warn, so ESLint's 1 means an error-severity message all the same: a file that would not parse, or a disable comment naming a rule only the main config defines. Both land in report.json. ESLint's 2 is a config or crash error.
- A step whose input step failed is not run, and shows as skipped with the failed step named. Failing unit tests mean coverage fails, which skips fallow-health.
- Timeouts: 10 minutes for coverage, 2 minutes for every other step. A timeout kills the step's whole process group, so a tool started through a shim stops too. Each step took under 25 seconds on Tyto.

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
```

The summary has one row per step: step, outcome (ran, ran with findings, failed, skipped), exit code, seconds, and a note naming the reason for a skip or failure. A failed step also prints the last 20 lines of its log. The script exits 1 when any step failed or was skipped for a failed input, and 0 otherwise.
