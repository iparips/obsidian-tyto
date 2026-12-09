---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Spec

A grep can order its hits by the day each note records, newest first, leave out folders the vault describes as about itself, and names the vault tags its pattern matches. A "last time I did X" question then takes one grep and one read, not a search of the weeks after every hit.

- [0-prompt.md](0-prompt.md) - handover to the build session
- [0-prompt-design.md](0-prompt-design.md) - handover to the design session, spent now the design has landed
- [2-requirements.md](2-requirements.md) - the 9-step run that motivates it, the note_name_date sort, the folder exclusion, the tag lines, the prompt rule and the eval case
- [3-decisions.md](3-decisions.md) - D1 to D7 resolved: the requirements' choices, then the judgement-question listing and the dated decoy
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - step counts on a real vault and the eval case's baseline
- [design/1-index.md](design/1-index.md) - the date carried on SearchHit, the sort, the exclusion, the tag block, the result text and the eval case
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, per class
- [5-self-review.md](5-self-review.md) - the build's self-review: findings, checks and the eval run
- [test-coverage/1-index.md](test-coverage/1-index.md) - each changed method's branches against the tests that reach them
- [7-tasks.md](7-tasks.md) - the build order, nine commits
