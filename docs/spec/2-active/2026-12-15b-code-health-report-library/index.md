---
created: 2026-12-15
updated: 2026-12-15
---

# Code Health Report Library

| Stage        | Reviewed    | Findings                                |
| ------------ | ----------- | --------------------------------------- |
| Requirements | 2026-12-15  | 7: 5 fixed, 2 parked (D6, D7), resolved |
| Design       | Not started |                                         |
| Build        | Not started |                                         |

Extracts bun run report and scripts/report-page into a library a repo runs from its root, with one config file in and one output folder out. Tyto becomes its first consumer.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the boundary: what a repo supplies, what the library owns, what it writes
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks a person runs: Tyto unchanged, Node, another repo's layout, rules and switched-off steps
- [1-requirements/3-review.md](1-requirements/3-review.md) - what the requirements review found and what became of each finding
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md) - D1 to D7, all resolved, and the assumptions

## Design

- [2-design/prompt.md](2-design/prompt.md) - the prompt that hands the design to a fresh session
