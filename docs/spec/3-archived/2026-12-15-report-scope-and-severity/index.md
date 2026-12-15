---
created: 2026-12-15
updated: 2026-12-15
---

# Report Scope And Severity

| Stage        | Reviewed   | Findings                            |
| ------------ | ---------- | ----------------------------------- |
| Requirements | 2026-12-15 | 7: 6 fixed, 1 parked (D6), resolved |
| Design       | 2026-12-15 | 7: 6 fixed, 1 rejected              |
| Build        | 2026-12-15 | 3: 3 fixed                          |

Takes the report's source and test split from project configuration, measures the eval harness as source, and makes the details panel explain every cell's colour, worst first. It amends 2026-12-14-health-report-page and prepares the report for extraction into a library.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - why the colour and panel disagree, and what changes
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs on the built page
- [1-requirements/3-decisions.md](1-requirements/3-decisions.md) - D1 to D6: the scope setting, CRAP outside coverage, panel order, the knock-on to 2026-12-14b, and the harness as source
- [1-requirements/4-review.md](1-requirements/4-review.md) - what the requirements review found and what became of each finding

## Design

- [2-design/01-prompt.md](2-design/01-prompt.md) - the prompt that handed the design to a fresh session; spent
- [2-design/02-design.md](2-design/02-design.md) - the design's goal, linking the topic files that follow
- [2-design/03-panel-behaviour.md](2-design/03-panel-behaviour.md) - the panel today and after, as a table and one sequence diagram
- [2-design/04-scope-setting.md](2-design/04-scope-setting.md) - the glob module, report.config.mjs, the configs that read them, and coverage scope
- [2-design/05-panel.md](2-design/05-panel.md) - what worst means per category, the two ranking classes, and how DetailsPane draws them
- [2-design/06-lint-fixes.md](2-design/06-lint-fixes.md) - eslint.config.mjs's harness exemptions and the 41 errors they expose
- [2-design/07-docs.md](2-design/07-docs.md) - replacement text for the two developer docs this makes stale
- [2-design/08-references.md](2-design/08-references.md) - every site touched, with today's line, and what is out of scope
- [2-design/09-tasks.md](2-design/09-tasks.md) - the build order, seven commits
- [2-design/10-decisions.md](2-design/10-decisions.md) - D7 to D9: the setting's form, what worst means for a file's findings, a folder heading's colour
- [2-design/11-review.md](2-design/11-review.md) - what the design review found, and what sub-spec 5's redesign must know
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the unit-test plan, by class

## Build

- [3-build/1-prompt.md](3-build/1-prompt.md) - the prompt that handed the build to a fresh session; spent
- [3-build/2-review.md](3-build/2-review.md) - the build's self-review: findings and checks
- [3-build/test-coverage/1-index.md](3-build/test-coverage/1-index.md) - which branches the unit tests reach, and the gaps left to the acceptance checks
