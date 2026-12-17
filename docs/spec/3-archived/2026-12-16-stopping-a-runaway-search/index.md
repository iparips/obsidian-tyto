---
created: 2026-12-16
updated: 2026-12-17
---

# Stopping A Search Pattern That Would Freeze Obsidian

## Status

Shipped 2026-12-17, in pull request #16, merged at 73321bd.

| Stage        | Reviewed   | Findings                                                                                                                                            |
| ------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requirements | 2026-12-16 | 6: 6 fixed; round 2, 8: 7 fixed, 1 rejected; round 3, 6: 6 fixed; round 4, 4: 4 fixed                                                               |
| Design       | 2026-12-16 | 8: 7 fixed, 1 parked (D4, since resolved); round 2, 8: 8 fixed; round 3, 6: 5 fixed, 1 parked (D6, since resolved); round 4, 6: 5 fixed, 1 rejected |
| Build        | 2026-12-16 | 4: 3 fixed, 1 rejected; the re2js build's review parked D5, since resolved                                                                          |

Stops a grep_notes pattern, and the tag search that reuses it, from holding Obsidian's UI thread on a catastrophically backtracking match, by refusing the two shapes that cause one before RegExp compiles them: a quantified group, and repeats whose choices multiply past 50, per [ADR 2](../../../developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md). From [issue #12](https://github.com/iparips/obsidian-tyto/issues/12).

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the freeze, with measured timings, and what the change must cover
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks run by hand in Obsidian, on desktop and a phone
- [1-requirements/3-decisions.md](1-requirements/3-decisions.md) - D1 to D3, resolved: a shape check in front of RegExp (JavaScript), no time limit, no eval case
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements reviews

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the design prompt, spent: the design was written in a CI run
- [2-design/2-design.md](2-design/2-design.md) - goal, behaviour change and the sequence
- [2-design/3-changed-members.md](2-design/3-changed-members.md) - PatternShapeChecker, PatternRepeat and CHOICE_LIMIT (Search, new), the members that change, and what the model is told
- [2-design/4-unit-tests.md](2-design/4-unit-tests.md) - the unit-test plan, per method
- [2-design/5-tasks.md](2-design/5-tasks.md) - the build order
- [2-design/6-decisions.md](2-design/6-decisions.md) - D6 and D5, resolved: the shape check of ADR 2 with a cap of 50; D4, resolved: it fell away with the worker; and the assumptions the design rests on
- [2-design/7-review.md](2-design/7-review.md) - the design reviews

## Build

- [3-build/1-review.md](3-build/1-review.md) - the builder's handoff and the build reviews
- [3-build/2-review-prompt.md](3-build/2-review-prompt.md) - the block that starts the build review
- [3-build/3-test-coverage.md](3-build/3-test-coverage.md) - what the tests reach, per changed method, and the gaps
- [3-build/4-pr-description.md](3-build/4-pr-description.md) - the pull request's description
