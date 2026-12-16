---
created: 2026-12-13
updated: 2026-12-14
---

# Code Health Report

| Stage        | Reviewed   | Findings                       |
| ------------ | ---------- | ------------------------------ |
| Requirements | 2026-12-13 | 5: 4 fixed, 1 parked (D7)      |
| Design       | 2026-12-13 | 3: 1 fixed, 2 rejected         |
| Build        | 2026-12-13 | 6: 4 fixed, 1 resolved, 1 open |

Wire up existing free tools into one bun run report command, coverage, fallow, an ESLint report config and CodeCharta, then judge what they produce on Tyto before deciding whether to build anything custom. The research behind it is 2026-12-10e-idea-code-health-report, archived beside this spec.

The CodeCharta code city was built and later removed: the health report page replaced it on 2026-12-14, and nothing read its maps. Requirements and design no longer describe it. D4, the acceptance checks for the city and Java, the tool runs, the test coverage and the reviews are left as they were, as a record.

- [0-prompt-design.md](0-prompt-design.md) - the prompt that handed the design to a fresh session; spent
- [2-requirements.md](2-requirements.md) - what the report runs, what it writes, and what waits for the evaluation
- [3-decisions.md](3-decisions.md) - seven decisions, all resolved: coverage in verify, churn windows, CI (revisited: the report now runs in CI), installing ccsh, lint limits, security tools, and D7 on linting tests, taken by default
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - the checks a person runs: offline, clean tree, the two maps, measured coverage, missing Java, a failing tool, the evaluation
- [design/1-index.md](design/1-index.md) - the report script, its exit-code rule and churn windows, every config change, and what each tool did on Tyto
- [0-prompt-build.md](0-prompt-build.md) - the prompt handing the build to a fresh session
- [5-test-coverage.md](5-test-coverage.md) - what exercised each branch of the report script, since no unit test does
- [9-reviews-requirements.md](9-reviews-requirements.md), [9-reviews-design.md](9-reviews-design.md) and [9-reviews-build.md](9-reviews-build.md) - what each stage review found and what became of it
