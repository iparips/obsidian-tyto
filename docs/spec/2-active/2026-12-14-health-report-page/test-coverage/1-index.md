---
created: 2026-12-14
updated: 2026-12-14
---

# Test Coverage

Every branch in the joining and the page's pure modules is unit tested; the panes, the bundle and the file writes are covered only by the acceptance checks, as unit-tests/1-index.md planned.

Markers: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-report.md](2-report.md) - Band, ScopeFiles, ChangeCounts, CoverageSummary, FileFindings, ReportInputs, PageData and PageHtml
- [3-page.md](3-page.md) - FolderTree, TreemapLayout, PageStateRepository, and the panes that are judged by hand

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Script["report.mjs [Report]<br/>runInProcess, runStep"]
    Writer["ReportPageWriter [Report, new]<br/>write"]
    Inputs["ReportInputs [Report, new]<br/>read"]
    Scope["ScopeFiles [Report, new]<br/>list, isTest"]
    Changes["ChangeCounts [Report, new]<br/>read, parse"]
    Data["PageData [Report, new]<br/>build"]
    Findings["FileFindings [Report, new]<br/>fromHealth to fromEslint"]
    Cov["CoverageSummary [Report, new]<br/>build"]
    Band["Band [Report, new]<br/>ofValue, ofComplexity, ofSecurity"]
    Html["PageHtml [Report, new]<br/>build, escapeJson, escapeScript"]
    Main["main.mjs [Page, new]"]
    Panes["Toolbar, TreePane, MapPane, DetailsPane, PaneDividers [Page, new]<br/>mount"]
    Tree["FolderTree [Page, new]<br/>build, getCell, find, listFiles"]
    Layout["TreemapLayout [Page, new]<br/>layOut"]
    State["PageStateRepository [Page, new]<br/>update, select, toggleExpanded"]

    Script --> Writer
    Writer --> Inputs
    Writer --> Changes
    Writer --> Data
    Writer --> Html
    Inputs --> Scope
    Data --> Findings
    Data --> Cov
    Data --> Band
    Main --> Panes
    Main --> State
    Panes --> Tree
    Panes --> Layout
    Panes --> State
    Layout --> Tree
```

Arrows: uses-relationship (client to supplier).

## Gaps

- ChangeCounts.read, PageHtml.build, ReportPageWriter.write and runInProcess have no unit test, by design: the failed-tool and failed-coverage acceptance checks ran both of runInProcess's paths on 2026-12-14.
- The five panes and main.mjs have no unit test, by design; every acceptance check exercised them in Chrome.
- FileFindings defaults each omitted fallow array to empty, and only large_functions has a test; the other seven defaults share its shape.
