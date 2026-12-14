---
created: 2026-12-14
updated: 2026-12-14
---

# The Data And The Levels

## Inputs

Read from a bun run report on main on 2026-12-14, fallow 3.57.0 (health schema_version 14).

| Input           | Step                | Fields read                                                                                                                                                                               |
| --------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| scope           | none: a walk of src | every .ts and .tsx under src less .d.ts: 578 files, 262 of them outside tests                                                                                                             |
| health.json     | fallow-health       | findings[]: path, line, name, exceeded, cyclomatic, cognitive, crap; large_functions[]: path, line, name, line_count; file_scores[]: path, crap_max; summary: the four max\_\*\_threshold |
| hotspots-w.json | fallow-hotspots-w   | hotspots[]: path, score, commits, trend                                                                                                                                                   |
| dupes.json      | fallow-dupes        | clone_groups[].instances[]: file, start_line, end_line                                                                                                                                    |
| dead-code.json  | fallow-dead-code    | unused_files[].path; unused_exports[] and unused_types[]: path, line, export_name; unused_class_members[]: path, line, parent_name, member_name                                           |
| security.json   | fallow-security     | security_findings[]: path, line, category, severity, evidence                                                                                                                             |
| report.json     | eslint              | [].filePath (absolute), messages[]: ruleId, line, message                                                                                                                                 |
| coverage-final  | coverage            | keyed by absolute path; s, b, f and statementMap per file                                                                                                                                 |
| git log         | none: run by itself | git -c core.quotepath=off log --no-merges --since=date --format= --name-only -- src, per window                                                                                           |

- fallow leaves an empty array out of its JSON rather than writing [], as health.json does for large_functions when no function is over the size limit. Every array above defaults to empty.
- An input is read only when its step's result says it ran. Otherwise its category is not run, with the step's outcome and note as the reason.
- Every path is made repo-relative and kept only if it is in the scope list. fallow analyses scripts and root files too, and those drop out.
- A file is a test file when its path has a tests segment or starts with src/testUtils/, the coverage config's exclude list.
- Lines of code, which size the map's boxes, count each file's non-blank lines from disk.
- The git log counts a file under its current path only. A renamed file's commits before the rename are lost.

## Joining Per File

Each file carries a cell per category, and the findings the details panel lists. A cell is a value with its band, or a state: not run, or not in scope.

- Complexity and coverage: one finding per health finding, its message naming each limit in exceeded with the value and the limit from summary, such as cyclomatic 22 (limit 20). One per large_functions entry, as 89 lines (limit 60). The value is the count. An exceeded value outside the seven function kinds, such as file_lines, is named as fallow gives it.
- The highest CRAP: crap_max from file_scores, with the viz's label, high complexity, no test coverage at 30 or above and high complexity, low test coverage at 10 or above. file_scores holds 226 of the 262 in-scope files: one with no functions has no score and shows none.
- Duplication: one finding per clone group the file is in, listing the other instances as path:start-end. Two instances in one file are one group.
- Unused code: one finding per unused file (no line), export, type or class member (parent.member).
- Security: one finding per security finding, titled by its category, grouped by its severity, which Band reads back, with the evidence as its message.
- Hotspots, per window: the file's score, and one finding giving commits and trend. A file absent from hotspots, below the three-commit floor, scores 0.
- Changes, per window: the commit count from the git log, 0 for a file it never names.
- ESLint: one finding per message, grouped by ruleId, a parse error's null ruleId as parse error.
- Coverage: the four metrics as covered and total counts with their percentage, computed as istanbul does. A folder sums its files' counts before dividing, as istanbul's folder summary does. Lines come from the statements' start lines, a line covered when any statement on it ran; 0 of 0 is 100%.

A test file's coverage cell is not in scope, since tests produce coverage and the coverage config excludes them. The details panel says so rather than showing 0. Its ESLint cell counts like any other: eslint.report.config.mjs lints tests, with a function-length limit that skips describe callbacks alone.

## Levels

The band is none below moderate, moderate from moderate, high from high. The tree shows each folder's value: a sum for a count, the highest for a score.

| Category    | Value          | Folder  | Moderate                   | High                            |
| ----------- | -------------- | ------- | -------------------------- | ------------------------------- |
| Complexity  | findings       | sum     | highest CRAP 10            | any finding, or highest CRAP 30 |
| Duplication | clone groups   | sum     | 1                          | 2                               |
| Unused code | unused items   | sum     | 1                          | 3                               |
| Security    | findings       | sum     | any finding, low or medium | any high or critical finding    |
| Hotspots    | fallow's score | highest | 25                         | 40                              |
| Changes     | commits        | sum     | 3                          | 10                              |
| ESLint      | warnings       | sum     | 2                          | 5                               |

- Complexity and Security band on a tool's own levels, D5's rule, rather than on the count. A health finding is by definition at a limit, so any one is high.
- ESLint, from today's spread: 81 of 262 files warn, 158 warnings. 52 files carry one, 13 two, 6 three, 3 four, 3 five, then one each at 6, 7, 9 and 13. At 2 and 5, one warning stays grey, 22 files are ochre and 7 red.
- Hotspots, in coverage scope at 25 and 40: week 14 files ochre or red, 3 red; month 7 and 1; quarter 8 and 0; year and all 4 and 2. fallow's top score in scope is 76 for the week, 49 for the month, 34 for the quarter and 50 for the year and all.
- Changes, in coverage scope at 3 and 10: week 36 and 0; month 53 and 1; quarter 103 and 28; year and all 134 and 39. 3 is fallow's hotspot floor; 10 marks the top tenth to a fifth over a quarter or longer, and a quiet week stays quiet.
- Duplication and Unused code are rare: 7 clone groups in all, and 52 files in src with an unused item, 35 of them one. Any is worth a look; a second clone group or a third unused item makes a pattern.
- Folder bands are not drawn: the map colours files, and folders are frames with their value in the label.
