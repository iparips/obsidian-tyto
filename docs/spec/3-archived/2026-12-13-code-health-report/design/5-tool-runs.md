---
created: 2026-12-13
updated: 2026-12-13
---

# What Each Tool Did On Tyto

Run once on 2026-12-13 against a copy of the checkout in a scratch folder, with fallow 3.57.0, @vitest/coverage-v8 4.1.12, codecharta-analysis 2.4.0, ESLint 9.39.5, Java 25 and Node 22.20. Flags were read from each command's --help, and the git log command from CodeCharta's GitLogParser README at tag ana-2.4.0.

## Changes To The Spec

Three results changed the spec rather than the design alone.

- fallow analyses the whole repo, tests and src/testUtils included, and the coverage scope leaves those out. Functions there carry estimated coverage whatever the report does. The acceptance check that read "no estimated coverage note" could never pass; it now checks the match counts and production files only.
- The city's unifiedparser step now takes the coverage scope, not all of src. Over all of src, the 317 test and testUtils files became buildings with no coverage, which the acceptance check reads as a path mismatch.
- ccsh merge cannot join gitlogparser's map to the other two without a ccsh modify --set-root step, and hangs waiting for an answer when it tries. The requirements now name that step.

## Coverage

- 2,633 tests passed. The run took 22.8 seconds with coverage against 18.3 without, so instrumentation costs about a quarter.
- Statements 96.3%, branches 94.4%, functions 95.5%, lines 97.0% over the coverage scope.
- coverage-final.json keys are absolute paths; lcov.info paths start at src/.

## fallow

| Command      | Exit | Seconds | Result                                                                 |
| ------------ | ---- | ------- | ---------------------------------------------------------------------- |
| health       | 1    | 2       | Score 84 (B); 3 functions over threshold; 586 files, 7,566 functions   |
| hotspots     | 0    | under 1 | week 85, month 151, quarter 232, year 273, all 273 files ranked        |
| dupes        | 0    | under 1 | 7 clone groups, 0.5% of lines duplicated                               |
| dead-code    | 1    | under 1 | 96 findings, 51 of them unused class members; 4 unused files           |
| architecture | 0    | under 1 | no cycles; boundary and policy detectors did not run, having no config |
| security     | 2    | under 1 | rejected --format markdown; json is accepted                           |
| viz          | 0    | 1       | 1.1 MB self-contained HTML; its only URLs are XML namespaces           |

- health matched every one of the 262 files in coverage-final.json by path, with no --coverage-root. Its JSON summary carries istanbul_files_matched and istanbul_files_total, and each finding a coverage_source of istanbul or estimated.
- The health finding with estimated coverage sits in src/testUtils, outside the coverage scope.
- health --hotspots exits 0 with findings; the full health run exits 1. The exit-code rule in [2-report-script.md](2-report-script.md) treats both as ran.
- With reports/ untracked and not ignored, fallow analysed viz.html as source. With reports/ in .gitignore it did not: fallow honours .gitignore.
- fallow writes .fallow/ at the repo root, holding a .gitignore of a single star and three cache files.
- All four unused files it named are entry points it did not recognise: two eval suite files and two build scripts. The evaluation judges these.

## ESLint Report Config

- 262 files linted in 3 seconds, exit 0, no error-severity messages.
- 158 warnings: naming-convention 38, max-lines-per-function 34, max-params 29, no-restricted-syntax 15, max-classes-per-file 14, max-depth 13, max-lines 10, complexity 3, no-param-reassign 2.
- A disable comment naming an obsidianmd rule yields an error-severity "Definition for rule was not found" message, which is why ESLint's exit 1 counts as ran.
- No test or testUtils file reached the output.

## ccsh

- unifiedparser over the coverage scope: 262 files, 2 seconds. Over all of src: 579.
- coverageimport of lcov.info: 262 files, paths rooted at src.
- gitlogparser log-scan over the month log: 1 second. Its map is rooted at the repo, so src/ is one folder deeper than in the other two maps.
- ccsh modify writes an uncompressed .cc.json whatever the output name; the other commands append .gz.
- merge with the roots unaligned warned of no top-level overlap and then never returned: once after 10 minutes, and again with stdin from /dev/null, stopped after 3. With the churn map rerooted, merge took 1 second.
- The all-window map: 262 buildings, every one carrying rloc, max_complexity_per_function, line_coverage and number_of_commits.
- With no java on the path, ccsh --version exits 1 with a JAVA_HOME message.

## Not Verified

- Offline behaviour: no run had the network off. The acceptance check covers it.
- The CodeCharta Web Studio opening a map. The acceptance check covers it.
