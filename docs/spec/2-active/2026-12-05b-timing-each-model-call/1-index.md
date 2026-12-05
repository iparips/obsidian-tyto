---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Spec

Records how long each Mistral call took in the session transcript, so a slow turn can be traced to the provider or ruled out.

- [0-prompt.md](0-prompt.md) - handover to the session that builds it
- [0-prompt-design.md](0-prompt-design.md) - handover to the session that designs it
- [2-requirements.md](2-requirements.md) - why the transcript needs durations, what is timed, and the scenarios
- [3-decisions.md](3-decisions.md) - D1 the transcription call is timed, D2 tokens beside the duration, D3 count, total, median and slowest, D4 to D9 from the design, and the assumptions
- [4-acceptance-criteria.md](4-acceptance-criteria.md) - checks against the real API with a stopwatch
- [5-design-timing-each-model-call.md](5-design-timing-each-model-call.md) - where the clock sits, and how the duration reaches the step and the utterance
- [5-design-rendering.md](5-design-rendering.md) - every transcript line the change adds or alters
- [5-design-interfaces.md](5-design-interfaces.md) - the signatures, in build order
- [unit-tests/1-index.md](unit-tests/1-index.md) - the test plan, one heading per production method
- [7-tasks.md](7-tasks.md) - the four commits, each green on its own
