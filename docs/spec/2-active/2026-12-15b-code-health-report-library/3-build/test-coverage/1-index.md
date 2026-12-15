# Test Coverage: Code Health Report Library

Every new branch in the runner and report-page has a unit test, except the bin, ReportPageWriter (Report) and the node-will-not-start branch of SetupFacts (Report), which the design left untested or which needs a missing node.

Markers on each pseudocode line: [y] covered directly, [n] not covered, [i] covered indirectly.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Bin["code-health-report.mjs [Report]<br/>Responsibility: runs the steps in order and writes the summary"]
    Config["ReportConfig [Report, new]<br/>load, findProblems, applyDefaults"]
    Paths["ToolPaths [Report, new]<br/>resolve, findBin, findPackage"]
    Facts["SetupFacts [Report, new]<br/>read"]
    Doctor["ReportDoctor [Report, new]<br/>examine, renderSetupLines, renderDiagnosis"]
    ToolC["ToolChecks [Report, new]<br/>examine"]
    EnvC["EnvironmentChecks [Report, new]<br/>examine"]
    Steps["ReportSteps [Report, new]<br/>build"]
    Outcomes["StepOutcomes [Report, new]<br/>classify, ofSwitchedOff, ofToolNotFound"]
    Writer["ReportPageWriter [Report]<br/>write: weights and source root"]
    Scope["ScopeFiles [Report]<br/>list"]
    Changes["ChangeCounts [Report]<br/>read, readWindow"]
    Html["PageHtml [Report]<br/>build"]
    Weights["FindingWeights [Report, new]<br/>getWeight, describe"]
    Ranking["PriorityRanking [Report]<br/>rank, score"]
    Markdown["PrioritiesMarkdown [Report]<br/>render, describeUsage"]
    Tree["FolderTree [Report]<br/>build"]

    Bin --> Config
    Bin --> Paths
    Bin --> Facts
    Bin --> Doctor
    Bin --> Steps
    Bin --> Outcomes
    Bin --> Writer
    Doctor --> ToolC
    Doctor --> EnvC
    Writer --> Scope
    Writer --> Changes
    Writer --> Html
    Writer --> Markdown
    Markdown --> Ranking
    Ranking --> Weights
    Markdown --> Weights
```

Arrows: uses-relationship (client to supplier).

## Files

- [2-runner.md](2-runner.md) - ReportConfig, ToolPaths, SetupFacts, the doctor, ReportSteps and StepOutcomes
- [3-report-page.md](3-report-page.md) - the source root, the bundle and the weights, node side and page side

## Gaps

- The bin: --doctor, the argument check, the off and not-found records in runStep, and the log-tail skip. Checked by hand in the acceptance run, not by a unit test.
- ReportPageWriter.write: the FindingWeights and sourceRoot wiring. Checked by Tyto's priorities.md matching the baseline.
- SetupFacts.readNode when node will not start.
