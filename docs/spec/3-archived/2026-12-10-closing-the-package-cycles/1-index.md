---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Spec

Closes the model-engine and engine-session cycles by moving values, adding one port and removing ToolNoteOpening, so dependencies point one way with no behaviour change.

- [0-prompt-build.md](0-prompt-build.md) - hands the build stage to a fresh session
- [0-prompt-design.md](0-prompt-design.md) - spent: handed the design stage to a fresh session
- [2-requirements.md](2-requirements.md) - why each cycle is open, what moves, and the prerequisite
- [3-decisions.md](3-decisions.md) - D1 to D4 from the user, D5 to D8 closed in design: where the port goes, its name, the retarget events, the test fake; D9 from the user, a command opening a non-markdown file unbinds the session
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - a turn still runs, and the panel labels a tool's move and the user's move as today
- [design/1-index.md](design/1-index.md) - the design: behaviour change, the retarget split, interfaces, the fake, the moves and the docs rewrite
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan for the retarget split and the five engine tests on the port
- [7-tasks.md](7-tasks.md) - five commits, each green
