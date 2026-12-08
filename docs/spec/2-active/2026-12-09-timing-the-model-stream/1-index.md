---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Spec

Streams each chat reply so a call records its first token, first answer token and output rate, and names them in the transcript and the eval summary.

- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - why the recommended model needs its own figures, what each time measures, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 to D3 resolved, D4 open, and the assumptions about Mistral's stream
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against a real provider on desktop and mobile, and an eval run
