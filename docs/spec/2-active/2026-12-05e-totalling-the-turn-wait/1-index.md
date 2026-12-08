---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Spec

Names on each turn's progress header how long the turn waited on providers and across how many calls, once that passes 10 s.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [2-requirements.md](2-requirements.md) - why a turn needs a wait total, what it counts, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D6, all resolved
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against a real provider and a restored session
- [5-design-totalling-the-turn-wait.md](5-design-totalling-the-turn-wait.md) - the duration on the call report, the total on the progress entry, and the header text
- [5-design-interfaces.md](5-design-interfaces.md) - every signature the change adds or changes, in build order
- [6-unit-tests.md](6-unit-tests.md) - the test plan, one heading per production method
