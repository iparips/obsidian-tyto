---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Eval Harness

One heading per harness method the design changes, all in the evals harness. Where existing tests cover every branch they are named and nothing is added: one test per branch, never two. A branch a reshape moves with no test today gains one before the move. Test paths are after the folder moves.

## CaseTotals.describe (new)

```text
"<pass> of <all> cases passed, <fail> failed, <error> errored. <every> passed every run."
```

New report/tests/case-totals.test.ts:

```text
tallies of each verdict, one passing every run
  counts each verdict and the cases passing every run
```

## SuiteRunLabel.describe (new)

```text
"Commit <commit>[, with uncommitted changes]. Model <ModelLabel>. Plugin <version>."
```

New suite-run/tests/suite-run-label.test.ts:

```text
a clean tree
  names the commit, model and plugin
uncommitted changes
  says so after the commit
```

## ReportPage.build And SummaryMarkdown.build

Only describeRun and describeTotals change inside them. report-page.test.ts lines 32 to 57 and summary-markdown.test.ts lines 40 to 82 assert both sentences, running and finished, and stay as they are.

## SummaryMarkdown.describeStreamTimes (C13)

```text
pieces = StreamMedians.of(calls).describeFigures()
none -> leave the line out; else "Over <n> call(s): <pieces>."
```

summary-markdown.test.ts lines 113 to 138 cover it. describeFigures' own tests are sub-spec 3's.

## SuiteRunReader.read And GitState.read

suite-run-reader.test.ts keeps its provider, model and effort test, passing a GitFacts. Its three git tests move whole to the new suite-run/tests/git-state.test.ts and call GitState.read: from git and clean, uncommitted, GITHUB_SHA.

## RunLog Constructor And build

Each run-log.test.ts test calls `new RunLog(SUITE_RUN, transcriptKept).build(...)`. The kept and not-kept branches already have a test each.

## ResultsJson.build

```text
each run not passed -> { run, outcome, reason if errored | failed assertions, log, transcript }
```

results-folder-suite.test.ts's results.json test covers the failed entry. Nothing covers the errored one, so C7 adds, in a new results/tests/results-json.test.ts:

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

C9 adds, ahead of the rewrite, in eval-case-parser.test.ts:

```text
a set holding a malformed file after a valid one
  fails with the malformed file's message
```

## TurnDriver.drive And RunSession

```text
TurnDriver.drive: FakeApp over the vault; new RunSession; driveTurns; save editors; session.buildRecord
driveTurns: record each later utterance, drive it, stop after a failed or timed-out turn
RunSession.driveTurn: arm the limit, process, clear it, record the result, read what the turn appended
```

turn-driver.test.ts's 17 tests cover the transcript version, a markdown open retargeting, both sides of the limit, a fresh vault per run, the second utterance in one session, the record over two turns, and the stop after a failure. Four branches moving into RunSession have no test. C10 adds the first three, before the move, in run/tests/run-session.test.ts:

```text
a case giving editor text over its target
  records the editor text as the target's note before the run
a case giving no target
  drives the turn with no note bound
a command opening a non-markdown file
  unbinds the session, so the next request names no note
```

The fourth, a recorded step without a provider call, is tested only if a driven run can produce one. If none can, the builder says so in 1-design/12-review.md rather than test a state the caller cannot reach.

## FakeApp, CaseTally, The Builders

Renames, dropped exports and test builders: no behaviour changes, and no test beyond call sites.
