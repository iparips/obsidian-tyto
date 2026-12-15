---
created: 2026-12-15
updated: 2026-12-15
---

# Test Coverage: Reporters And Results

Legend: [y] covered directly, [n] not covered, [i] covered only through another path.

### RunLog, ConsoleReporter, ResultsFolder

```text
RunLog(suiteRun, transcriptKept).build(...)
  [y] transcript kept -> link
  [y] not kept -> "Not kept"
ConsoleReporter.reportRun
  [y] passed -> nothing
  [y] else -> print the log
ConsoleReporter.reportCase, reportSuite
  [y] print nothing
ResultsFolder.reportRun
  [y] writes the log and transcript
```

- run-log.test.ts, console-reporter.test.ts, results-folder.test.ts.

### ResultsJson.buildFailedRun And buildCause

```text
each run not passed -> { run, outcome, cause, log, transcript }
  [y] errored -> reason
  [y] failed -> broken assertions
  [y] passed -> no entry
```

- results-json.test.ts: the errored entry. results-folder-suite.test.ts: the failed entry and a passed run left out.

### CaseTotals, SuiteRunLabel, describeRun

```text
CaseTotals.describe
  [y] counts each verdict and the cases passing every run
SuiteRunLabel.describe
  [y] clean tree
  [y] uncommitted changes
ReportPage, SummaryMarkdown describeRun
  [y] running and finished sentences, bytes unchanged
```

- case-totals.test.ts, suite-run-label.test.ts, report-page.test.ts, summary-markdown.test.ts.
