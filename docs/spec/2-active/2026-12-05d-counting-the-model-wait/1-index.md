---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Spec

Shows a live count of seconds in the panel while a provider call or a transcription runs, so a slow provider reads as a wait on the provider rather than a stuck turn.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [2-requirements.md](2-requirements.md) - why the wait needs a count, what it covers, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D6, all resolved
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against a real provider, on desktop and mobile
- [5-design-counting-the-model-wait.md](5-design-counting-the-model-wait.md) - the two call reports, the view hooks that count, and the architecture doc line
- [5-design-interfaces.md](5-design-interfaces.md) - every signature the change adds, in build order
- [6-unit-tests.md](6-unit-tests.md) - the test plan, one heading per production method
