---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Model-Engine Cycle: Spec

Moves NoteDetails and TurnEndingKind out of engine so model imports nothing from it, closing the cycle 2026-12-09f-forgetting-earlier-turns widened.

- [2-requirements.md](2-requirements.md) - why the cycle is open, what moves, and the prerequisite
- [3-decisions.md](3-decisions.md) - D1, where the two values move to, open and blocking
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - a turn still runs in a real vault
