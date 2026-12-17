---
created: 2026-12-17
updated: 2026-12-17
---

# Installing The Code Health Report From Its Own Repo

## Status

Shipped 2026-12-17, built in dbf1bf7.

| Stage        | Reviewed   | Findings                                          |
| ------------ | ---------- | ------------------------------------------------- |
| Requirements | 2026-12-17 | 5: 5 fixed                                        |
| Design       | skipped    | small: the requirements give every line to change |
| Build        | 2026-12-17 | none                                              |

Replaces scripts/code-health-report, Tyto's built-in copy of the report, with the released tyto-code-health package, installed from its 0.1.0 tag on GitHub.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - every file that changes, with its new text, and what stays
- [1-requirements/2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the report is unchanged, and CI can install the package
- [1-requirements/3-decisions.md](1-requirements/3-decisions.md) - no open decisions; the assumptions
- [1-requirements/4-review.md](1-requirements/4-review.md) - what the requirements review found

## Build

- [3-build/1-review-prompt.md](3-build/1-review-prompt.md) - the prompt that starts the build's review session
- [3-build/2-handoff-to-review.md](3-build/2-handoff-to-review.md) - the builder's handover
- [3-build/3-review.md](3-build/3-review.md) - what the build review found, and its checks
- [3-build/4-review-test-coverage.md](3-build/4-review-test-coverage.md) - what the tests reach, and the acceptance checks left to run
