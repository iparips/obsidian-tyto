---
created: 2026-12-18
updated: 2026-12-18
---

# Saying Search Is Off When A Request Needs It

## Status

Active.

| Stage        | Reviewed   | Findings   |
| ------------ | ---------- | ---------- |
| Requirements | 2026-12-18 | 8: 8 fixed |
| Design       | no         |            |
| Build        | no         |            |

With vault search off, a request that needs it gets a reply saying search is off, with a link to the setting that turns it on, instead of a vague failure.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - why the off state is unclear today, what the reply must say, and the docs that warn a new user first
- [1-requirements/2-decisions.md](1-requirements/2-decisions.md) - D1 and D2, resolved: the reply links to the settings; the base prompt fixture is re-recorded
- [1-requirements/3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the hand checks: the reply, the link on desktop and a phone, dictation still working, the README
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements review: 8 findings, all fixed

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the prompt that starts the design session
