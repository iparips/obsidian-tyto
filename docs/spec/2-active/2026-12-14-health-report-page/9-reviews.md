---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews

## Requirements Review

2026-12-14: not ready. All seven findings since fixed, the last when Ilya resolved D1; the reshape that followed was not re-reviewed. Ilya chose to go to design without a second round.

### Req-1: D1 is open and blocking [fixed]

Treemap or folder list decides most of the page, and only Ilya can choose.

Fixed: Ilya resolved D1 on 2026-12-14, choosing three panes with a treemap, which reshaped the requirements and added D4 and D5, both since resolved.

### Req-2: The panel-reducer scenario cites a CRAP finding that is cyclomatic [fixed]

health.json gives reduce exceeded cyclomatic with crap null. In scope, the one CRAP finding is entry-markdown-render.ts line 35 at CRAP 30.

Fixed: the scenario uses entry-markdown-render.ts.

### Req-3: Complexity and coverage was defined two ways [fixed]

The requirements said every health finding over threshold, the assumption said over CRAP 30, and fallow flags at 30, not over it.

Fixed: the category holds every health finding with the limit it reached, at or above.

### Req-4: The viz-label assumption was wrong [fixed]

viz.html labels by crap_max: no test coverage at 30, low at 10. crap_max is already in health.json.

Fixed: the page uses the same rule, and the assumption now says the viz likely scores from estimated coverage.

### Req-5: No Out of Scope for likely pull-ins [fixed]

Churn, architecture, the other dead-code kinds, a treemap, history and failing verify were all plausible additions.

Fixed: an Out of Scope section names them.

### Req-6: Failed coverage was not covered [fixed]

Failing tests fail coverage, which skips fallow health; neither the sidebar nor the tree said what happens.

Fixed: In Scope says both say coverage did not run and the tree comes from the scope's file list; a check covers it.

### Req-7: In Scope cited open decisions as settled [fixed]

Fixed: both now read as the decision's recommendation.

## Design Review

2026-12-14: not ready, seven findings. All fixed; the design is now ready.

### Des-1: The planned tests fail lint [fixed]

A .mjs test using vitest's globals gets no-undef for describe, it and expect, and lint runs at --max-warnings 0. Page code writing innerHTML gets @microsoft/sdl/no-inner-html.

Fixed: unit-tests/1-index.md has each test import from vitest; design/4-page.md builds the DOM with createElement and textContent.

### Des-2: The test plan named a missing method and left methods out [fixed]

It was headed PageHtml.escapeForTag where the interfaces declare escapeJson and escapeScript, and it had no entry for ScopeFiles.list, ChangeCounts.read, PageHtml.build, ReportPageWriter.write, runInProcess or runStep.

Fixed: headings match the interfaces, ScopeFiles.list is tested against a temporary directory, and unit-tests/1-index.md lists the rest under Not Unit Tested with the check that covers each.

### Des-3: The JSON escape read as a no-op [fixed]

design/4-page.md and the test plan said every < is written as <; the backslash escape was lost in writing.

Fixed: both name the escape and the method that applies it.

### Des-4: Two docs went stale with no replacement text [fixed]

The earlier spec's step table gained no report-page row, and the developer page still said every step's log holds its stdout and stderr.

Fixed: 7-tasks.md carries the table row, the changed sentence above it, and the new logs line.

### Des-5: The repo root was never passed in [fixed]

ScopeFiles.list, FileFindings.fromEslint and PageData.build take a root, but ReportInputs.read and ReportPageWriter.write did not. The type Band also shared its name with the class.

Fixed: both take root, report.mjs passes process.cwd(), and the type is BandLevel.

### Des-6: One assumption was false and two were checkable [fixed]

The hotspot assumption said scores top out at 40 or more in every window; the quarter's in-scope top is 34. fallow's pin is confirmed in package.json, and a finding with no line is a design rule, not an assumption.

Fixed: the assumption and design/3-data.md give each window's top score, the pin is stated as a fact inside the upgrade assumption, and the line rule lives in design/3-data.md alone.

### Des-7: D1 to D4 still read as recommending what Ilya did not choose [fixed]

Each opened with its answer, but its old Recommend line and D1's Blocks the design line read as current.

Fixed: each says the recommendation was not taken, and the empty Decisions heading is gone. design/3-data.md also gains the year's change counts.
