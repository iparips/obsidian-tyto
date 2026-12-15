---
created: 2026-12-15
updated: 2026-12-15
---

# Code Health Report Library

| Stage        | Reviewed   | Findings                                |
| ------------ | ---------- | --------------------------------------- |
| Requirements | 2026-12-15 | 7: 5 fixed, 2 parked (D6, D7), resolved |
| Design       | 2026-12-15 | 8: 8 fixed; D14 added after it          |
| Build        | 2026-12-15 | 4: 3 fixed, 1 open (Build-4)            |

Extracts bun run report and scripts/report-page into a library a repo runs from its root, with one config file in and one output folder out. Tyto becomes its first consumer.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the boundary: what a repo supplies, what the library owns, what it writes
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs: Tyto unchanged, Node, another repo's layout, rules and switched-off steps
- [1-requirements/3-review.md](1-requirements/3-review.md) - what the requirements review found and what became of each finding
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - D1 to D7, all resolved, and the assumptions

## Design

- [2-design/01-prompt.md](2-design/01-prompt.md) - the prompt that handed the design to a fresh session; spent
- [2-design/02-design.md](2-design/02-design.md) - goal, behaviour change, sequence, out of scope; links the topic files
- [2-design/03-package.md](2-design/03-package.md) - the package's path, files, bin and dependencies, and Tyto's files around it
- [2-design/04-config.md](2-design/04-config.md) - report.config.mjs: every setting, its default, and a wrong or missing file
- [2-design/05-runner-and-page.md](2-design/05-runner-and-page.md) - finding each tool, the setup check and --doctor, the step list, the page bundle, the source root, the priorities wording
- [2-design/06-interfaces.md](2-design/06-interfaces.md) - every new class and changed signature
- [2-design/07-readme.md](2-design/07-readme.md) - the package README's text
- [2-design/08-tyto-doc.md](2-design/08-tyto-doc.md) - docs/developer/3-code-health-report.md's replacement text
- [2-design/09-tasks.md](2-design/09-tasks.md) - the build order, seven commits, with today's lines
- [2-design/decisions/1-index.md](2-design/decisions/1-index.md) - D8 to D14, all resolved, and the assumptions
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the unit-test plan, per class
- [2-design/10-review.md](2-design/10-review.md) - what the design review found, the requirement lines the design changed, and what 2026-12-14b relies on

## Build

- [3-build/prompt.md](3-build/prompt.md) - the prompt that handed the build to a fresh session; spent
- [3-build/review.md](3-build/review.md) - the build's self-review: findings, checks and what is pre-existing
- [3-build/test-coverage/1-index.md](3-build/test-coverage/1-index.md) - which branches the unit tests reach, per changed class
