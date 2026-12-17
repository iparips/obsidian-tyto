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
- [1-requirements/2-decisions.md](1-requirements/2-decisions.md) - D1 to D3, resolved: the reply links to the settings; the base prompt fixture is re-recorded; the setting is read live
- [1-requirements/3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the hand checks: the reply, the link on desktop and a phone, dictation still working, the README
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements review: 8 findings, all fixed

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the prompt that started the design session, spent
- [2-design/2-design.md](2-design/2-design.md) - goal, behaviour change, sequence, build order and out of scope
- [2-design/3-prompt-changes.md](2-design/3-prompt-changes.md) - which prompt sections and tool descriptions change with search off, and their text
- [2-design/4-fixture.md](2-design/4-fixture.md) - release-3-prompt.txt re-recorded, in full
- [2-design/5-settings-link.md](2-design/5-settings-link.md) - the obsidian://tyto-settings handler and SettingsTabOpener
- [2-design/6-evals.md](2-design/6-evals.md) - search_enabled in an eval case, and the two search-off cases
- [2-design/7-docs.md](2-design/7-docs.md) - the replacement text for the README, the user guide and the eval docs
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the unit-test plan, per method
- [2-design/8-decisions.md](2-design/8-decisions.md) - no open decisions; the assumptions the design rests on
