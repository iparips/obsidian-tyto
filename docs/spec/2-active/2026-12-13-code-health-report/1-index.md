---
created: 2026-12-13
updated: 2026-12-13
---

# Code Health Report

| Stage        | Reviewed   | Findings                  |
| ------------ | ---------- | ------------------------- |
| Requirements | 2026-12-13 | 5: 4 fixed, 1 parked (D7) |
| Design       | no         |                           |
| Build        | no         |                           |

Wire up existing free tools into one bun run report command, coverage, fallow, an ESLint report config and CodeCharta, then judge what they produce on Tyto before deciding whether to build anything custom. The research behind it is 2026-12-10e-code-health-report in 1-upcoming.

- [0-prompt-design.md](0-prompt-design.md) - the prompt handing the design to a fresh session
- [2-requirements.md](2-requirements.md) - what the report runs, what it writes, and what waits for the evaluation
- [3-decisions.md](3-decisions.md) - seven decisions: six resolved, on coverage in verify, churn windows, CI, installing ccsh, lint limits and security tools; D7, on linting tests, open and non-blocking
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks a person runs: offline, clean tree, the two maps, missing Java, the evaluation
- [9-reviews.md](9-reviews.md) - what each stage review found and what became of it
