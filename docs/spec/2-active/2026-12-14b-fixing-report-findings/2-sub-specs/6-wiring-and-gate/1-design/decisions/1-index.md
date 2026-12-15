---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions: Wiring, Main And The Gate

D6.1 to D6.8. None blocks the build: each has a recommendation the design is written to, and an unanswered one takes it by default. D6.1 to D6.3 and D6.6 to D6.8 shape the gate, so an answer against the recommendation changes G8, F1 or F2 rather than the fixes.

- [2-gate.md](2-gate.md) - D6.1 how the rules reach eslint.config.mjs, D6.2 how coverage fails the build, D6.3 which fallow checks gate, D6.6 where the coverage gate lives, D6.7 how the report finds eslint.config.mjs, D6.8 where coverage is written
- [3-code.md](3-code.md) - D6.4 buildTurnFactory's length, D6.5 how main.ts gets its tests

## Assumptions

- Sub-spec 5's D5-1 to D5-7 read [open], and its build merged with them so. Under the decisions format they resolve to their recommendations, keep, taken by default, and 04-suppressions.md applies them. If the user answers one otherwise, its rows leave 04-suppressions.md and the site is reshaped in a W commit before G2.
