---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Spec

The harness learns each daily note's date from the vault's daily-notes settings. A grep can then cover a span of days in one call, wherever the notes for those days are filed, and resolve_date can name the note for a day.

- [0-prompt.md](0-prompt.md) - handover to the build session
- [0-prompt-design.md](0-prompt-design.md) - handover to the design session; spent, kept for the record
- [2-requirements.md](2-requirements.md) - the challenges trace that motivates it, what changes, and the scenarios
- [2-requirements-scenarios.md](2-requirements-scenarios.md) - the scenarios, Given, When and Then
- [2-requirements-walkthrough.md](2-requirements-walkthrough.md) - the challenges question end to end: the model's calls and what the harness does on the grep
- [3-decisions.md](3-decisions.md) - D1 to D8 resolved; D9 and D10 resolved, from the design; and the assumptions about Obsidian's settings
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real vault and an eval run against the cost baseline
- [design/1-index.md](design/1-index.md) - the design: dating a note, the span grep, resolve_date's spans, interfaces and docs
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit test plan
- [7-tasks.md](7-tasks.md) - build order
- [8-self-review.md](8-self-review.md) - findings from the self-review once the build was green
- [test-coverage/1-index.md](test-coverage/1-index.md) - what the tests reach, by production method
