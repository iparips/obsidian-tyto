---
created: 2026-12-09
updated: 2026-12-10
---

# Forgetting Earlier Turns: Spec

Eval cases that span several turns pin down what a follow-up needs from the turns before it. Then each request stops resending what earlier turns no longer need, one level at a time, each level measured against those cases.

- [0-prompt-design.md](0-prompt-design.md) - handover to the design session, spent now the design has landed
- [0-prompt.md](0-prompt.md) - handover to the build session, with a pause at every eval run
- [2-requirements.md](2-requirements.md) - what a session resends today, the follow-up cases, the levels, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D13 resolved, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real session and an eval run per level
- [design/1-index.md](design/1-index.md) - the marks, the levels, the projection's types, the transcript, the prompt statement and the eval cases
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, by production method
- [7-tasks.md](7-tasks.md) - the build order: the rename, then eight commits, with an eval run after each from the prompt statement on
