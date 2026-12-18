---
created: 2026-12-18
updated: 2026-12-18
---

# Updating The Dependencies

## Status

Active.

| Stage        | Reviewed   | Findings   |
| ------------ | ---------- | ---------- |
| Requirements | 2026-12-18 | 7: 7 fixed |
| Design       | no         |            |
| Build        | no         |            |

Bun and every package behind its latest release updated, each step passing `bun run verify`, with no change in behaviour.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - what updates, in what order, what is left alone and the rules from the issue
- [1-requirements/2-decisions.md](1-requirements/2-decisions.md) - no open decisions; the assumptions the update rests on
- [1-requirements/3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the hand checks: the panel loads, an edit lands, a date question, CI
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements review: 7 findings, all fixed

## Design

- [2-design/1-design.md](2-design/1-design.md) - the updates tried, the tsconfig change TypeScript 6 forces, and the build order
- [2-design/2-decisions.md](2-design/2-decisions.md) - D1 and D2, open: TypeScript 7 and ESLint 10 held back
