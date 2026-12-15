# Report Page

Tests in scripts/code-health-report/report-page/tests and report-page/page/tests.

## ScopeFiles, FileFindings and ReportInputs (Report)

```text
ScopeFiles.isInScope: [y] .ts under src  [y] .d.ts  [y] .ts under scripts
ScopeFiles.list: [y] onlyPaths naming one  [y] onlyPaths empty  [y] null: the walk as before
FileFindings.fromJudge: [y] two findings under the path  [y] no findings: absent
ReportInputs.read
  [y] compliance read when judge ran   [y] judge off: null with its status
  [y] change set: one file scoped, summary returned   [y] none: every file, null
ReportPageWriter.write: [i] passes changeSet on; the end-to-end run
```

- scope-files, file-findings and report-inputs tests.

> Gaps: ReportPageWriter, untested as the library leaves it.

## PageData (Report)

### build

```text
[y] changeSet carried
compliance cell
  [y] one finding: 1, moderate, finding listed
  [y] judged, none found: 0 (the all-ran case)
  [y] skipped: notInScope with Not judged: <reason>.
  [y] judge did not run: notRun, judge null
[y] judge: model, rubric hash, skipped
```

- page-data.test.mjs.

> Gaps: none. The ranking case the plan named was dropped as unchanged code; see 7-report-page.md.

## PrioritiesMarkdown and ComplianceMarkdown (Report)

```text
describeChangeSet: [y] base, short merge base, count  [y] none
ComplianceMarkdown.describe
  [y] off  [y] status missing  [y] failed: did not run with its note
  [y] findings by file and line  [y] no findings  [y] skipped files listed
[i] render places both, through the generated-line and ranking cases
```

> Gaps: none.

## StatusLine and DetailsPane (Report)

```text
StatusLine.create: [y] change set and judge clauses  [y] neither
DetailsPane.createCategory, notInScope
  [y] a file: the cell's note  [y] none: test-files sentence
  [y] a folder, every file noted: the first note  [y] a file without: test-files sentence
```

> Gaps: none.
