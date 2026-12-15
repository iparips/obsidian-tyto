---
created: 2026-12-15
updated: 2026-12-15
---

# Test Coverage: Sub-spec 5 Build

Every new branch has a test, but for RunSession's two the design accepted. Legend: [y] covered directly, [n] not covered, [i] covered only through another path.

- [2-run-session.md](2-run-session.md) - TurnDriver and RunSession
- [3-results.md](3-results.md) - the reporters, results.json and the run heading
- [4-suite-run-and-parsing.md](4-suite-run-and-parsing.md) - SuiteRunReader, GitState, the case parser, the retry wait and the panel recorder

## Gaps

- A step without a provider call is unreachable from a driven run (2-review.md, Bld-3).
- RunSession.followOpens's non-markdown arm is not pinned alone (2-review.md, Bld-2).

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Driver["TurnDriver [Evals]<br/>drive, driveTurns"]
    Session["RunSession [Evals, new]<br/>driveTurn, buildRecord, buildEngine"]
    Folder["ResultsFolder [Evals]<br/>create, reportRun"]
    Console["ConsoleReporter [Evals]<br/>reportRun"]
    Log["RunLog [Evals]<br/>constructor, build"]
    Json["ResultsJson [Evals]<br/>buildFailedRun, buildCause"]
    Page["ReportPage And SummaryMarkdown [Evals]<br/>describeRun"]
    Totals["CaseTotals [Evals, new]<br/>describe"]
    Label["SuiteRunLabel [Evals, new]<br/>describe"]
    Reader["SuiteRunReader [Evals]<br/>read"]
    Git["GitState [Evals]<br/>read"]
    Parser["EvalCaseParser [Evals]<br/>parseAll"]
    Given["GivenParser [Evals]<br/>parseEditorText"]
    Retry["RetryingChatProvider [Evals]<br/>default wait"]
    Driver --> Session
    Folder --> Log
    Folder --> Json
    Folder --> Page
    Console --> Log
    Page --> Totals
    Page --> Label
    Reader --> Git
    Parser --> Given
```

Arrows: uses-relationship (client to supplier).
