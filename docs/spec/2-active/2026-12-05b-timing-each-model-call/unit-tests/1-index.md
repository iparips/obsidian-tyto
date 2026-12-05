---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Unit Tests

The test plan for [../5-design-timing-each-model-call.md](../5-design-timing-each-model-call.md), one heading per production method. Every clock is aClock (testUtils, new), so no test reads the machine's time.

- [2-model-providers.md](2-model-providers.md) - TokenUsage read off the response, and ChatTurn carrying it
- [3-session-transcript.md](3-session-transcript.md) - recording the call on the step, and the three renderers
- [4-engine-and-panel.md](4-engine-and-panel.md) - the clock around complete, and around transcribe

Run with bun run test and bun run lint. Not bun run verify, which reformats the whole repo.
