---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Unit Tests

The moves change only imports, so the suite as it stands covers them. The plan covers the retarget split and the five engine tests that change their transcript reads. A test file not named here changes in imports alone, or gains the fifth TurnProgressPublisher argument.

- [2-retarget.md](2-retarget.md) - EditEngine, ToolDispatcher, SessionProgress, the panel and PanelRecorder
- [3-transcript-port.md](3-transcript-port.md) - the five engine tests that read FakeTranscriptWriter in place of TranscriptRepository, OpenedNoteWait, and what changes with no new test
