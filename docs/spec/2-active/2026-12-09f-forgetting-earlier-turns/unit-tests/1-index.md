---
created: 2026-12-10
updated: 2026-12-10
---

# Forgetting Earlier Turns: Unit Tests

The unit-test plan, one heading per production method the design changes, each naming the test file it lands in. Vitest, in a tests/ folder beside the code, using the helpers in src/testUtils.

- [2-stored-marks.md](2-stored-marks.md) - StoredMessages, SessionSnapshotFactory, SessionHistory, HistoryTurn and the restore: the turns on disk and back
- [3-recorded-endings.md](3-recorded-endings.md) - SessionRepository opening turns and recording endings, the runner, EditEngine, the correction and the restore
- [4-history-turn.md](4-history-turn.md) - HistoryTurn: dropping refusals, clipping, and reducing one turn
- [5-history-abridger.md](5-history-abridger.md) - AbridgedText, HistoryAbridger and AbridgedHistory: the levels over a whole history
- [6-sending-and-recording.md](6-sending-and-recording.md) - ModelService, the transcript's earlier turns, and the prompt statement
- [7-eval-case-parsing.md](7-eval-case-parsing.md) - EvalCaseParser, ThenParser and ConversationParser
- [8-eval-runs-and-checks.md](8-eval-runs-and-checks.md) - TurnDriver, PanelRecorder, CaseChecker, ConversationCheck and the printers
