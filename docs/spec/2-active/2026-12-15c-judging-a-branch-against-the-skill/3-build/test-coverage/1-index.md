# Test Coverage: Judging A Branch Against The Skill

Every branch the design's test plan names is covered; the gaps are the spawning seams the design leaves untested, three error branches, and the judge's concurrency past one batch.

Markers on each pseudocode branch: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-runner.md](2-runner.md) - RunArguments, ChangeSet, ReportConfig, StepOutcomes, ToolPaths, SetupFacts, ReportDoctor and its checks
- [3-judge.md](3-judge.md) - Rubric, JudgePrompt, ClaudeCaller, ClaudeCallOutcomes, JudgeFindings, BranchJudge, JudgeLog
- [4-report-page.md](4-report-page.md) - ScopeFiles, FileFindings, ReportInputs, PageData, PrioritiesMarkdown, Toolbar, DetailsPane

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Bin["Code Health Report Bin [Report]<br/>Changed: readArguments, readChangeSet, buildJudgeStep, runStep, runInProcess"]
    Args["RunArguments [Report, new]<br/>parse"]
    Set["ChangeSet [Report, new]<br/>resolveMergeBase, read, parseDiff, parseChangedLines"]
    Doctor["ReportDoctor [Report]<br/>Changed: examine, renderDiagnosis"]
    Checks["ToolChecks And EnvironmentChecks [Report]<br/>Changed: checkClaude, checkRubric"]
    Facts["SetupFacts [Report]<br/>Changed: read, readClaudeVersion, readClaudeHasSafeMode, readRubric"]
    Paths["ToolPaths [Report]<br/>Changed: resolve, findOnPath"]
    Judge["BranchJudge And ChangedFileSelection [Report, new]<br/>judge, selectFiles, readChangedFile"]
    Caller["ClaudeCaller And ClaudeStreamJson [Report, new]<br/>ask, buildArgs, read"]
    Rubric["Rubric And JudgePrompt [Report, new]<br/>read, listRules, buildSystemPrompt, buildFilePrompt"]
    Screen["JudgeFindings And JudgeLog [Report, new]<br/>screen, render"]
    Writer["ReportPageWriter And ReportInputs [Report]<br/>Changed: write, read"]
    Page["PageData And FileFindings [Report]<br/>Changed: build, fromJudge"]
    Views["PrioritiesMarkdown, ComplianceMarkdown, StatusLine And DetailsPane [Report]<br/>Changed: describeChangeSet, describe, create, createCategory"]

    Bin --> Args
    Bin --> Set
    Bin --> Doctor
    Bin --> Facts
    Bin --> Paths
    Bin --> Judge
    Bin --> Writer
    Doctor --> Checks
    Judge --> Caller
    Judge --> Rubric
    Judge --> Screen
    Writer --> Page
    Writer --> Views
```

Arrows: uses-relationship (client to supplier).

## Gaps

- The bin: readChangeSet, buildJudgeStep and runInProcess have no unit test, as the library leaves the bin. The end-to-end run on 2026-12-15 exercised each; readChangeSet's catch of a failing git was not run.
- ClaudeCaller.ask and runClaude spawn claude, so stay untested by design. The end-to-end run exercised the success path; the timeout and spawn-error paths were never run.
- ChangeSet.readGit's throw on a failing git, and readPath's trailing-tab trim for a path holding a space.
- BranchJudge.askAll past one batch: every test judges at most two files, so the four-at-a-time batching and an empty judged list are not reached.
- JudgeLog.describeClaude when no call printed an init line.
