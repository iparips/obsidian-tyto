---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Spec

Records how long each Mistral call took in the session transcript, so a slow turn can be traced to the provider or ruled out.

- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - why the transcript needs durations, what is timed, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 the transcription call is timed, D2 tokens beside the duration, D3 count, total, median and slowest, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against the real API with a stopwatch
