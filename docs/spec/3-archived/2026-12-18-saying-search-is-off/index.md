---
created: 2026-12-18
updated: 2026-12-18
---

# Saying Search Is Off When A Request Needs It

## Status

Shipped 2026-12-18, in pull request #17, merged at d843fea.

| Stage        | Reviewed   | Findings               |
| ------------ | ---------- | ---------------------- |
| Requirements | 2026-12-18 | 8: 8 fixed             |
| Design       | 2026-12-18 | 9: 8 fixed, 1 rejected |
| Build        | 2026-12-18 | 3: 2 fixed, 1 rejected |

With vault search off, a request that needs it gets a reply saying search is off, with a link to the setting that turns it on, instead of a vague failure.

## Requirements

- [1-requirements/1-requirements.md](1-requirements/1-requirements.md) - why the off state is unclear today, what the reply must say, and the docs that warn a new user first
- [1-requirements/2-decisions.md](1-requirements/2-decisions.md) - D1 to D3, resolved: the reply links to the settings; the base prompt fixture is re-recorded; the setting is read live
- [1-requirements/3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the hand checks: the reply, the link on desktop and a phone, search on without Reset, no note open, dictation still working, the README
- [1-requirements/4-review.md](1-requirements/4-review.md) - the requirements review: 8 findings, all fixed

## Design

- [2-design/1-prompt.md](2-design/1-prompt.md) - the prompt that started the design session, spent
- [2-design/2-design.md](2-design/2-design.md) - goal, behaviour change, sequence, build order and out of scope
- [2-design/3-prompt-changes.md](2-design/3-prompt-changes.md) - which prompt sections and tool descriptions change with search off, the search-on statement, and their text
- [2-design/4-fixture.md](2-design/4-fixture.md) - release-3-prompt.txt re-recorded in full, and the lines every-section-prompt.txt gains
- [2-design/5-settings.md](2-design/5-settings.md) - the obsidian://tyto-settings handler and SettingsTabOpener, and reading search live each step
- [2-design/6-evals.md](2-design/6-evals.md) - search_enabled in an eval case, and the three search-off cases
- [2-design/7-docs.md](2-design/7-docs.md) - the replacement text for the README, the user guide and the eval docs
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md) - the unit-test plan's index, and the existing tests that move to search on
- [2-design/unit-tests/2-prompt-sections.md](2-design/unit-tests/2-prompt-sections.md) - tests for ModelsRole, CommandSection and QuestionSection
- [2-design/unit-tests/3-skills-and-fixtures.md](2-design/unit-tests/3-skills-and-fixtures.md) - tests for SkillSection and the two fixtures
- [2-design/unit-tests/4-link-and-tools.md](2-design/unit-tests/4-link-and-tools.md) - tests for SettingsTabOpener, TytoPlugin and ToolCatalogue
- [2-design/unit-tests/5-live-setting.md](2-design/unit-tests/5-live-setting.md) - tests for reading search live
- [2-design/unit-tests/6-evals.md](2-design/unit-tests/6-evals.md) - tests for search_enabled in the eval harness
- [2-design/8-decisions.md](2-design/8-decisions.md) - no open decisions; the assumptions the design rests on, the live setting included
- [2-design/9-review.md](2-design/9-review.md) - the design review: 9 findings, 8 fixed and 1 rejected

## Build

- [3-build/1-prompt.md](3-build/1-prompt.md) - the prompt that starts the build session
- [3-build/2-review-prompt.md](3-build/2-review-prompt.md) - the prompt that starts the build's review session
- [3-build/3-handoff-to-review.md](3-build/3-handoff-to-review.md) - the builder's handover: base commit, departures, findings cleared, and the end-to-end check left undone
- [3-build/4-review.md](3-build/4-review.md) - the build review: 3 findings, 2 fixed and 1 rejected, and the checks run
- [3-build/5-pr-description.md](3-build/5-pr-description.md) - the pull request's description
- [3-build/review-test-coverage/1-index.md](3-build/review-test-coverage/1-index.md) - the build's test coverage per changed method, and its gaps
