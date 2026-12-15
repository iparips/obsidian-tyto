---
created: 2026-12-14
updated: 2026-12-15
---

# Unit Tests: Changed Methods

Each harness method a reshape changes, and the existing tests that hold it.

## ReportPage.build And SummaryMarkdown.build

Only describeRun and describeTotals change inside them. report-page.test.ts lines 32 to 57 and summary-markdown.test.ts lines 40 to 82 assert both sentences, running and finished, and stay as they are.

## SuiteRunReader.read And GitState.read

suite-run-reader.test.ts keeps its provider, model and effort test, passing a GitFacts. Its three git tests move whole to the new suite-run/tests/git-state.test.ts and call GitState.read: from git and clean, uncommitted, GITHUB_SHA.

## RunLog Constructor And build

Each run-log.test.ts test calls `new RunLog(SUITE_RUN, transcriptKept).build(...)`. The kept and not-kept branches already have a test each.

## ConsoleReporter.reportRun

```text
passed -> nothing; else print runLog.build(evalCase, runNumber, record, outcome), the RunLog built with transcriptKept false
```

console-reporter.test.ts's two reportRun tests cover both branches, constructing the reporter as today.

## ResultsFolder.create And reportRun

```text
create(suiteRun, root): the folder, and a RunLog built with transcriptKept true, appended last to the private constructor
reportRun: write runLog.build(...) under the run's log path, as today
```

results-folder.test.ts's reportRun tests cover the log written, and its create tests the folder's path. No branch is added.

## ResultsJson.build

```text
each run not passed -> { run, outcome, reason if errored | failed assertions, log, transcript }
```

results-folder-suite.test.ts's results.json test covers the failed entry. Nothing covers the errored one, so C8 adds, in a new results/tests/results-json.test.ts:

```text
a case with an errored run
  writes the run's number, outcome, reason, log and transcript paths in failedRuns
```

## GivenParser.parse

eval-case-parser-malformed.test.ts's "given.editor: needs a given.target" test covers parseEditorText's failure; the complete-case test covers editor text with a target.

## EvalCaseParser.parseAll

```text
parse each source in path order; first failed -> its message
repeated id -> failure naming both paths; else every case
```

C11 adds, ahead of the rewrite, in eval-case-parser.test.ts:

```text
a set holding a malformed file after a valid one
  fails with the malformed file's message
```

## Renames: CaseVerdictKind And resolveFn

Type and parameter renames in report/case-tally.ts and provider/retrying-chat-provider.ts: no behaviour changes, and no test beyond turn-driver.test.ts's own executor rename. The builders C10 adds change arrange code only.
