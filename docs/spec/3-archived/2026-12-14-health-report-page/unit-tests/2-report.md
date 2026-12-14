---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Each Input

scripts/report-page/tests/. Shape and suite setup are in [1-index.md](1-index.md).

## ScopeFiles

### list

Against a temporary directory.

```text
lists .ts and .tsx files under src, less .d.ts
counts non-blank lines
marks test files
leaves out other file types, such as a .txt fixture
```

### isTest

```text
a path with a tests segment is a test
a path under src/testUtils/ is a test
src/testUtilsLike/a.ts is not
src/engine/turn/model-service.ts is not
```

## Band

### ofValue, ofComplexity, ofSecurity

```text
pseudocode
  ofValue: high at or above high, moderate at or above moderate, else none
  ofComplexity: high if any finding or crapMax >= 30, moderate if crapMax >= 10, else none
  ofSecurity: high if any high or critical, moderate if any other, else none
```

```text
ofValue
  below moderate is none
  at moderate is moderate
  at high is high
ofComplexity
  a finding with no crap score is high
  no finding and crapMax 30 is high
  no finding and crapMax 10 is moderate
  no finding and no crapMax is none
ofSecurity
  one low finding is moderate
  a medium and a critical finding is high
  no findings is none
```

## ChangeCounts.parse

```text
counts each path once per commit it appears in
ignores the blank lines between commits
keeps a path with spaces whole
returns an empty map for an empty log
```

## CoverageSummary

### build

```text
all four metrics, covered, total and percentage, from s, b, f and statementMap
a line with one statement run and one not is covered
two statements starting on one line count one line
a file with no branches reports branches 100
```

### combine

```text
sums each metric's counts before dividing
```

## FileFindings

### fromHealth

```text
a cyclomatic finding names the value and the limit from summary
a crap finding names CRAP to one decimal and the limit
a combined exceeded names each limit it reached
a large function becomes a finding naming its lines and the unit size limit
each finding carries its function name and line
```

### fromDupes, fromDeadCode, fromSecurity, fromHotspots, fromEslint

```text
fromDupes
  each instance's file gets a finding listing the other instances as path:start-end
  two instances in one file make one finding there
fromDeadCode
  an unused file has no line
  an unused export and type name the export
  an unused class member names parent.member
fromSecurity
  carries category, severity and evidence at its line
fromHotspots
  one finding per file, naming commits and trend
fromEslint
  makes the absolute filePath repo-relative
  groups by ruleId
  a message with a null ruleId groups as parse error
```

## PriorityRanking

```text
rank
  ranks only test files when asked for them
  leaves out test files and files with no findings
  ranks a heavier category above several lighter findings
  breaks a tie by path
  gives each file the priority its score reaches
score
  raises the cost by a tenth for each commit in the quarter
  weighs an untested function below low line coverage
  weighs a naming or loop rule below a shape rule
  lists findings heaviest category first, then by line
```

## PrioritiesMarkdown.render

```text
names an input that did not run
writes one line for a message repeated on several lines
places a file in the priority its score reaches, and marks an empty one
ranks test files in a part of their own, numbered with a T
heads each ranked file with its score and facts
```

## CoverageGaps.toFindings

```text
finds nothing where coverage did not run or the file is not in scope
lists each function no test runs
lists line coverage under the floor with every uncovered run
finds nothing for line coverage at the floor
```

## CoverageSummary, gaps

```text
findUntestedFunctions names an anonymous function by its line alone
findUncoveredLines joins uncovered statements with no covered line between them into one run
```
