---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Design

How the harness dates daily notes, takes a span on grep_notes, and reads spans in resolve_date. Start with the design itself; the rest are its parts.

- [2-searching-by-date.md](2-searching-by-date.md) - goal, behaviour change, sequence, out of scope and references
- [3-dating-a-note.md](3-dating-a-note.md) - where dating lives, reading the settings, the year rules, the span filter and the eval vault
- [4-resolver-and-prompt.md](4-resolver-and-prompt.md) - the spans caught before chrono, resolve_date's answer, the schemas and the search section
- [5-interfaces-dating.md](5-interfaces-dating.md) - the new search/daily-notes types
- [6-interfaces-changes.md](6-interfaces-changes.md) - changed signatures on existing production files
- [7-interfaces-test-doubles.md](7-interfaces-test-doubles.md) - what the test doubles and the eval harness gain
- [8-docs.md](8-docs.md) - the replacement text for the docs this makes stale
