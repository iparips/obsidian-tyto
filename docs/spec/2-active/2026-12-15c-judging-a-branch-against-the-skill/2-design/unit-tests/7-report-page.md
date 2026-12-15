---
created: 2026-12-15
updated: 2026-12-15
---

# Report Page

Existing test files in report-page/tests and report-page/page/tests, as the library leaves them, gain these cases. report-fixtures.mjs gains aJudgeFindings and aChangeSet.

## ScopeFiles.isInScope and list

```text
isInScope: under sourceRoot, matches sourceFiles, matches no excludedFiles
list: the walk as the library builds it; with onlyPaths, only those paths
```

```text
isInScope
  a .ts file under src: in scope
  a .d.ts file, or a .ts file under scripts: not
list with onlyPaths naming one of two files
  lists that file alone, with its lines and isTest
list with onlyPaths empty
  lists nothing
```

## FileFindings.fromJudge

```text
each judged file's findings, keyed by path: line, group the rule, title confidence <level>, message the reason
```

```text
a judged file with two findings
  makes two findings under its path, each naming its rule as the group
a judged file with none
  is absent from the map
```

## ReportInputs.read

```text
compliance from judge/findings.json when the judge step ran; scope narrowed to changeSet's paths; changeSet's summary returned
```

```text
the judge ran (judge joins the existing all-ran case's steps and files)
  returns findings.json as compliance, and the judge's status
the judge was off
  returns compliance null
a change set of one file, with two files under src
  scopes the one file, and returns baseRevision, mergeBase and fileCount 1
no change set
  scopes every file, and returns changeSet null
```

## PageData.build

```text
compliance joins FIXED and collectSources; judge from inputs.compliance; a skipped file notInScope with its reason; changeSet carried
```

```text
a file with one judged finding
  makes its compliance cell 1, moderate, and lists the finding
  carries the judge's model, rubric hash and skipped files
a judged file with no findings
  makes its cell 0
a file judge.skipped names past the cap
  makes its cell notInScope, with the note Not judged: past the 30-file cap.
compliance null
  makes every compliance cell not run, and judge null
```

The ranking score needs no case: PriorityRanking reads only WEIGHTS, which this change leaves alone, so a test would cover unchanged code.

A judged file with no findings reaching a cell of 0 is the all-ran case's compliance cell, since aReportInputs now carries an empty aJudgeFindings.

PrioritiesMarkdown, Toolbar and DetailsPane are in [8-priorities-and-page.md](8-priorities-and-page.md).
