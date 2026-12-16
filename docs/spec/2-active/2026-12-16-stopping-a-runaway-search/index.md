---
created: 2026-12-16
updated: 2026-12-16
---

# Stopping A Search Pattern That Would Freeze Obsidian

## Status

Active.

| Stage        | Reviewed | Findings |
| ------------ | -------- | -------- |
| Requirements | 2026-12-16 | 6: 6 fixed |
| Design       | no       |          |
| Build        | no       |          |

Stops a grep_notes pattern, and the tag search that reuses it, from holding Obsidian's UI thread for seconds or minutes on a catastrophically backtracking match. From [issue #12](https://github.com/iparips/obsidian-tyto/issues/12).

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the freeze, with measured timings, and what the guard must cover
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks run by hand in Obsidian, on desktop and a phone
- [1-requirements/3-decisions.md](1-requirements/3-decisions.md) - D1 to D3, resolved: a worker with a time limit, 1 second per note, no eval case
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements review: six findings, all fixed

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the design prompt, spent: the design was written in the same CI run
- [2-design/2-design.md](2-design/2-design.md) - goal, behaviour change, the sequence, and what the model is told
- [2-design/3-interfaces.md](2-design/3-interfaces.md) - the new pattern-scan types
- [2-design/4-changed-members.md](2-design/4-changed-members.md) - the existing members that change, and every construction site
- [2-design/5-unit-tests.md](2-design/5-unit-tests.md) - the test doubles and the unit-test plan
- [2-design/6-tasks.md](2-design/6-tasks.md) - the build order
- [2-design/7-decisions.md](2-design/7-decisions.md) - no open decisions; the assumptions the design rests on
