---
created: 2026-12-09
updated: 2026-12-09
---

# Forgetting Earlier Turns: Spec

Eval cases that span several turns pin down what a follow-up needs from the turns before it. Then each request stops resending what earlier turns no longer need, one level at a time, each level measured against those cases.

- [2-requirements.md](2-requirements.md) - what a session resends today, the follow-up cases, the levels, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D4, D6 and D7 resolved, D5 open, and the assumptions about Mistral and the transcript
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks on a real session and an eval run per level
