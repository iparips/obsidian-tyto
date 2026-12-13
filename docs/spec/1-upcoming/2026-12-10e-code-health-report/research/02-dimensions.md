---
created: 2026-12-10
updated: 2026-12-10
---

# Dimensions

Every dimension wanted has a producer, and all but files per folder land in one CodeCharta map.

| Dimension                 | Metric                                                      | Producer                                              | In the city |
| ------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- | ----------- |
| Test coverage             | line, branch and statement coverage per file                | Vitest lcov, imported by ccsh coverageimport          | Yes         |
| Cyclomatic, per file      | logic_complexity (cyclomatic-like) and complexity           | ccsh unifiedparser; FTA as a second opinion           | Yes         |
| Cyclomatic, per function  | max, min, mean and median complexity per function, per file | ccsh unifiedparser; ESLint complexity rule names each | Yes, as max |
| Churn per file, by window | number_of_commits, weeks_with_commits, number_of_authors    | ccsh gitlogparser over a git log cut with --since     | Yes         |
| Files per folder          | count of files in each folder                               | the city's district size; a script for a number       | Partly      |
| Lines per file            | loc and rloc (lines with code, no blanks or comments)       | ccsh unifiedparser                                    | Yes         |
| Rule breaks               | file over 120 lines, function over 20, folder over 10 files | ESLint core rules, a folder-count script, ccsh gate   | As a metric |
| Block breaks              | classes breaking the skill's building-block rules           | custom ESLint rules, see 07-ddd-checks.md             | As a metric |

## What the city cannot show alone

- Per-function complexity reaches the map only as a per-file summary: max, min, mean and median. A list naming each function over the limit needs ESLint's complexity rule or FTA.
- Files per folder shows as the area of a district, not as a number. A script that counts files per folder and writes CSV can feed it back through ccsh csvimport as a metric on each file.
- Rule breaks arrive as a metric only if something writes them. The same CSV route works: one column per rule, 1 where the file breaks it.

## Churn windows

ccsh gitlogparser has two modes. repo-scan reads the whole history. log-scan reads a git log file, so a window is the log's own --since: a week, a month, a quarter, a year, or none for since the start.

Each window is its own map. The Web Studio can open several maps side by side or as a delta, so this month's churn can be set against this year's.
