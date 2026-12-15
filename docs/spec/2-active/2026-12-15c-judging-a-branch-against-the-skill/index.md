---
created: 2026-12-15
updated: 2026-12-15
---

# Judging A Branch Against The Skill

| Stage        | Reviewed   | Findings   |
| ------------ | ---------- | ---------- |
| Requirements | 2026-12-15 | 9: 9 fixed |
| Design       | no         |            |
| Build        | no         |            |

Adds a diff option to bun run report, naming a base ref, and a model judge that reads each changed file against the code-generation skill's rules no lint rule checks.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the diff option, the judge, how its findings show and fail
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs: narrowing, a planted breach, untouched lines, hand-labelled accuracy, the unchanged full report
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - D1 to D7, all resolved, and the assumptions
- [1-requirements/4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was fixed

## Design

- [2-design/prompt.md](2-design/prompt.md) - the block that starts the design session
