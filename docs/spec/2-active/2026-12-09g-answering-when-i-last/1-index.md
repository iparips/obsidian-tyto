---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Spec

A grep can order its hits by the day each note records, newest first, leave out folders the vault describes as about itself, and names the vault tags its pattern matches. A "last time I did X" question then takes one grep and one read, not a search of the weeks after every hit.

- [0-prompt-design.md](0-prompt-design.md) - handover to the design session
- [2-requirements.md](2-requirements.md) - the 9-step run that motivates it, the note_name_date sort, the folder exclusion, the tag lines, the prompt rule and the eval case
- [3-decisions.md](3-decisions.md) - D1 to D5 resolved; assumptions about topic notes and tag matching
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - step counts on a real vault and the eval case's baseline
