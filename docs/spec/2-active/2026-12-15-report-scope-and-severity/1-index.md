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

- [0-prompt-design.md](0-prompt-design.md) - the prompt that handed the design to a fresh session; spent
- [0-prompt-build.md](0-prompt-build.md) - the prompt handing the build to a fresh session
- [2-requirements.md](2-requirements.md) - why the colour and panel disagree, and what changes
- [decisions/1-index.md](decisions/1-index.md) - D1 to D9: the scope setting, CRAP outside coverage, panel order, the knock-on to 2026-12-14b, and the design's three
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks a person runs on the built page
- [design/1-index.md](design/1-index.md) - the design: the glob module and report setting, coverage scope, the two rankings, the lint fixes and doc text
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, by class
- [7-tasks.md](7-tasks.md) - the build order, seven commits
- [9-reviews-requirements.md](9-reviews-requirements.md) - what the requirements review found and what became of each finding
- [9-reviews-design.md](9-reviews-design.md) - what the design review found, and what sub-spec 5's redesign must know
- [9-reviews-build.md](9-reviews-build.md) - the build's self-review: findings and checks
- [test-coverage/1-index.md](test-coverage/1-index.md) - which branches the unit tests reach, and the gaps left to the acceptance checks
