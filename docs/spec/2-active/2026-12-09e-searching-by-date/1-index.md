---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Spec

The harness learns each daily note's date from the vault's daily-notes settings. A grep can then cover a span of days in one call, wherever the notes for those days are filed, and resolve_date can name the note for a day.

- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - the challenges trace that motivates it, what changes, and the scenarios
- [2-requirements-scenarios.md](2-requirements-scenarios.md) - the scenarios, Given, When and Then
- [2-requirements-walkthrough.md](2-requirements-walkthrough.md) - the challenges question end to end: the model's calls and what the harness does on the grep
- [3-decisions.md](3-decisions.md) - D1 to D8 resolved, and the assumptions about Obsidian's settings
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real vault and an eval run against the cost baseline
