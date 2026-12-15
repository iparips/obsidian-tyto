---
created: 2026-12-15
updated: 2026-12-15
---

# Test Coverage

Every branch the build added is unit tested, directly or through a caller; the panel's notRun and notInScope paths and the CSS tints are left to 1-requirements/2-acceptance-criteria.md.

Markers: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-scope.md](2-scope.md) - the TEST_FILES guard, ScopeFiles, ReportInputs and PageData
- [3-panel.md](3-panel.md) - FileFindings, OverLimitRatio, Band, FolderTree, FileRanking, ViolationRanking and DetailsPane

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Guard["test-files.test.mjs [Report Config, new]<br/>TEST_FILES agreement"]
    Inputs["ReportInputs [Report Page]<br/>read"]
    Scope["ScopeFiles [Report Page]<br/>list, isTest"]
    Data["PageData [Report Page]<br/>buildFile, isInCoverageScope, buildCoverage"]
    Findings["FileFindings [Report Page]<br/>fromHealth, fromEslint, groupByPath"]
    Ratio["OverLimitRatio [Report Page, new]<br/>ofHealthFinding, ofEslintMessage"]
    Pane["DetailsPane [Report Page]<br/>createCategory, createFileEntry, createFindingItem"]
    Files["FileRanking [Report Page, new]<br/>rank"]
    Violations["ViolationRanking [Report Page, new]<br/>rank"]
    Tree["FolderTree [Report Page]<br/>listFindings"]
    Band["Band [Report Page]<br/>compareWorstFirst"]

    Inputs --> Scope
    Data --> Findings
    Findings --> Ratio
    Pane --> Files
    Pane --> Violations
    Pane --> Tree
    Files --> Tree
    Files --> Band
    Violations --> Band
```

Arrows: uses-relationship (client to supplier).

## Gaps

- DetailsPane.createCategory's notRun and notInScope returns are untested, as before this build; only their heading's class changed.
- Band.compareWorstFirst has no test of its own; both rankings' band-order cases reach it.
- page.css's two tint rules are judged by eye in the acceptance criteria.
