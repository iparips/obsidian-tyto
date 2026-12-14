# Design: The Priorities File

The report-page step also writes reports/priorities.md: the files to fix first, source code then test code, ranked, for a person or an agent to work down. It reads the same data the page embeds, so the two never disagree.

## What It Holds

- A header with the date, a note naming any input that did not run, and how to use the file.
- Totals: files per priority and findings per category, each split into source and test.
- Two parts, Source Code then Test Code. Each holds every file of its kind with a finding, highest score first, in three priority sections. Ranks run on across a part's sections; test ranks carry a T, so T1 is the worst test file. A section with no files says None. Each file has its rank, path, score, lines, line coverage, highest CRAP and commits in the last quarter.
- Under each file, its findings: heaviest category first, then by line. The same message on several lines reads once, with every line listed.
- A test file has no coverage findings, and ESLint does not lint tests, so its findings are complexity, duplication, unused code and security.

## Coverage Findings

CoverageSummary records, per source file, the functions no test runs and the runs of uncovered lines. A run ends only at a covered line, so blank lines between two uncovered statements do not split it. CoverageGaps turns them into findings:

- Low line coverage, under 80% of lines: one finding with the share covered and every uncovered run, such as lines 13-24, 36-40.
- Untested function: one per function no test runs, named unless istanbul calls it anonymous. Repeats merge onto one bullet with their lines.

## How A File Is Scored

A file's score is the sum of its findings' weights, times 1 plus a tenth of its commits in the last quarter. Problems in code that keeps changing are paid for on every change, so churn raises them.

| Finding                      | Weight |
| ---------------------------- | ------ |
| Security                     | 100    |
| Complexity (fallow health)   | 50     |
| Duplication                  | 20     |
| Low line coverage            | 30     |
| ESLint shape rules           | 10     |
| Unused code                  | 5      |
| Untested function            | 5      |
| ESLint naming and loop rules | 3      |

- Naming and loop rules weigh less because each is a rename or a one-statement rewrite, not a reshaping. Without that, a file with nine Fn-suffix warnings outranked one with a CRAP-30 function.
- An untested function weighs less than low line coverage because one uncovered callback is a small gap. At 15 each, a file of uncovered callbacks outranked complex code.
- Hotspots are not scored as findings: fallow's hotspot score is churn already, and churn enters through the multiplier.
- Ties break by path, so the file is stable between runs on the same tree.

## Priority Sections

A reviewer takes files from Priority 1 first; the sections save them choosing a cut-off.

| Section    | Meaning          | Score       |
| ---------- | ---------------- | ----------- |
| Priority 1 | fix first        | 100 or more |
| Priority 2 | fix next         | 30 to 99    |
| Priority 3 | fix when passing | below 30    |

100 is one security finding, two complexity findings, or ten shape warnings in a file that has not changed. With coverage findings, on 2026-12-14 the sections held 10, 34 and 61 source files, and 1, 3 and 13 test files.

## Modules

```javascript
// coverage-gaps.mjs (new): toFindings(coverage) returns a file's coverage findings.
// priority-file-markdown.mjs (new): describe(entry, prefix), one ranked file's Markdown.
// priority-ranking.mjs (new): rank(files, isTest) returns { file, findings, commits, score, rank,
// priority }, highest first; findPriority(entry); score(file), weigh(finding), listFindings(file), getCommits(file). WEIGHTS,
// LIGHT_FINDINGS and PRIORITIES are exported for the file's own description of the scoring.
// priorities-markdown.mjs (new): render(data) returns the Markdown; ReportPageWriter writes it.
```
