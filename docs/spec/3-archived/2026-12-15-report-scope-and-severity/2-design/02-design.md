---
created: 2026-12-15
updated: 2026-12-15
---

# Design: Report Scope And Severity

The report reads its test files from a setting Tyto feeds from one module of globs, the eval harness becomes source everywhere, and the details panel explains every cell's colour, worst first.

## Goal

The page stops deciding test code in its own code, so it can become a library, and stops colouring files with a CRAP no test run produced. The panel then accounts for every coloured cell, ordered so the worst reads first.

## Files

- [03-panel-behaviour.md](03-panel-behaviour.md) - the panel today and after, as a table and one sequence diagram
- [04-scope-setting.md](04-scope-setting.md) - the glob module, report.config.mjs, the configs that read them, and coverage scope
- [05-panel.md](05-panel.md) - what worst means per category, the two ranking classes, and how DetailsPane draws them
- [06-lint-fixes.md](06-lint-fixes.md) - eslint.config.mjs's harness exemptions and the 41 errors they expose
- [07-docs.md](07-docs.md) - replacement text for the two developer docs this makes stale
- [08-references.md](08-references.md) - every site touched, with today's line, and what is out of scope

The unit-test plan is in [unit-tests/1-index.md](unit-tests/1-index.md) and the build order in [09-tasks.md](09-tasks.md).

## Logging

None. The report and its page log nothing, and this change adds no log point.
