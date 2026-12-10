---
created: 2026-12-09
updated: 2026-12-10
---

# Forgetting Earlier Turns: Spec

Eval cases that span several turns pin down what a follow-up needs from the turns before it. Then each request stops resending what earlier turns no longer need, one level at a time, each level measured against those cases.

## Where It Stopped

Archived 2026-12-10 after the last eval run passed every case five times out of five.

- which-notes-swim's median prompt tokens sit above the unabridged baseline, 123k against 118k: its last turn searches again rather than trusting a three-turn-old answer. The criterion that each level keeps follow-up tokens no higher is not met.
- The manual checks in 4-acceptance-criteria.md were not run, and no eval run has sent a cut refusal from an earlier turn.
- [8-self-review.md](8-self-review.md) and [test-coverage/1-index.md](test-coverage/1-index.md) hold the review of commits 5 to 8.

## Files

- [0-prompt-design.md](0-prompt-design.md) - handover to the design session, spent now the design has landed
- [0-prompt.md](0-prompt.md) - handover to the build session, with a pause at every eval run
- [2-requirements.md](2-requirements.md) - what a session resends today, the follow-up cases, the levels, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D13 resolved, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real session and an eval run per level
- [design/1-index.md](design/1-index.md) - the marks, the levels, the projection's types, the transcript, the prompt statement and the eval cases
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, by production method
- [7-tasks.md](7-tasks.md) - the build order: the rename, then eight commits, with an eval run after each from the prompt statement on
