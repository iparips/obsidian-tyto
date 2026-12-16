---
created: 2026-12-16
updated: 2026-12-16
---

# Stopping A Search Pattern That Would Freeze Obsidian

| Stage        | Reviewed | Findings |
| ------------ | -------- | -------- |
| Requirements | no       |          |
| Design       | no       |          |
| Build        | no       |          |

Stops a grep_notes pattern, and the tag search that reuses it, from holding Obsidian's UI thread for seconds or minutes on a catastrophically backtracking match. From [issue #12](https://github.com/iparips/obsidian-tyto/issues/12).

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - the freeze, with measured timings, and what the guard must cover
- [1-requirements/3-decisions.md](1-requirements/3-decisions.md) - D1 to D3, open: the approach, the time limit, the eval case

The acceptance criteria, 1-requirements/2-acceptance-criteria.md, follow once the decisions are answered.
