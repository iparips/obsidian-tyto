---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Spec

Streams each chat reply so a call records its first token, first answer token and output rate, and names them in the transcript and the eval summary.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designed it; spent
- [2-requirements.md](2-requirements.md) - why the recommended model needs its own figures, what each time measures, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D5 resolved, and the assumptions about Mistral's stream and mobile fetch
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against a real provider on desktop and mobile, and an eval run
- [5-design-timing-the-stream.md](5-design-timing-the-stream.md) - the design: behaviour change, sequence, where the times are measured
- [5-design-interfaces-model.md](5-design-interfaces-model.md) - signatures the model package adds
- [5-design-interfaces-callers.md](5-design-interfaces-callers.md) - signatures engine, session and the eval suite add
- [5-design-rendering.md](5-design-rendering.md) - what each figure reads as, and replacement text for the docs it makes stale
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, one file per package
- [7-tasks-build-order.md](7-tasks-build-order.md) - five commits, each green
