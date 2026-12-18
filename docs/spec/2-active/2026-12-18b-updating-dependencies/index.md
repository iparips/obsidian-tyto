---
created: 2026-12-18
updated: 2026-12-18
---

# Updating The Dependencies

## Status

Active.

| Stage        | Reviewed   | Findings                      |
| ------------ | ---------- | ----------------------------- |
| Requirements | 2026-12-18 | 7: 7 fixed                    |
| Design       | 2026-12-18 | 5: 4 fixed, 1 parked (D1, D2) |
| Build        | 2026-12-18 | 3: 1 fixed, 2 rejected        |

Bun and every package behind its latest release updated, each step passing `bun run verify`, with no change in behaviour.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - what updates, in what order, what is left alone and the rules from the issue
- [1-requirements/2-decisions.md](1-requirements/2-decisions.md) - no open decisions; the assumptions the update rests on
- [1-requirements/3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the hand checks: the panel loads, an edit lands, a date question, CI
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements review: 7 findings, all fixed

## Design

- [2-design/1-design.md](2-design/1-design.md) - the updates tried, the tsconfig change TypeScript 6 forces, and the build order
- [2-design/2-decisions.md](2-design/2-decisions.md) - D1 and D2, open: TypeScript 7 and ESLint 10 held back
- [2-design/3-review.md](2-design/3-review.md) - the design review: 5 findings, 4 fixed and 1 parked as D1 and D2

## Build

- [3-build/1-review-prompt.md](3-build/1-review-prompt.md) - the prompt that starts the build's review session
- [3-build/2-handoff-to-review.md](3-build/2-handoff-to-review.md) - the builder's handover: base commit, the held-back majors, a flake, and the finding cleared
- [3-build/3-review.md](3-build/3-review.md) - the build review: 3 findings, 1 fixed and 2 rejected; Vitest's unmet @types/node peer goes in the pull request
- [3-build/4-review-test-coverage.md](3-build/4-review-test-coverage.md) - what the suite reaches on the updated stack, and the hand checks it cannot
- [3-build/5-pr-description.md](3-build/5-pr-description.md) - the pull request's description
