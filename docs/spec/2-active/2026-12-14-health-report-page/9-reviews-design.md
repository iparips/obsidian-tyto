---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews: Design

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
