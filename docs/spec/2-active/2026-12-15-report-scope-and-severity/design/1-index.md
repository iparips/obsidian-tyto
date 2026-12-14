---
created: 2026-12-15
updated: 2026-12-15
---

# Design: Report Scope And Severity

The report reads its test files from a setting Tyto feeds from one module of globs, the eval harness becomes source everywhere, and the details panel explains every cell's colour, worst first.

## Goal

The page stops deciding test code in its own code, so it can become a library, and stops colouring files with a CRAP no test run produced. The panel then accounts for every coloured cell, ordered so the worst reads first.

## Files

- [2-panel-behaviour.md](2-panel-behaviour.md) - the panel today and after, as a table and one sequence diagram
- [3-scope-setting.md](3-scope-setting.md) - the glob module, report.config.mjs, the configs that read them, and coverage scope
- [4-panel.md](4-panel.md) - what worst means per category, the two ranking classes, and how DetailsPane draws them
- [5-lint-fixes.md](5-lint-fixes.md) - eslint.config.mjs's harness exemptions and the 41 errors they expose
- [6-docs.md](6-docs.md) - replacement text for the two developer docs this makes stale
- [7-references.md](7-references.md) - every site touched, with today's line, and what is out of scope

The unit-test plan is in [../unit-tests/1-index.md](../unit-tests/1-index.md) and the build order in [../7-tasks.md](../7-tasks.md).

## Logging

None. The report and its page log nothing, and this change adds no log point.
