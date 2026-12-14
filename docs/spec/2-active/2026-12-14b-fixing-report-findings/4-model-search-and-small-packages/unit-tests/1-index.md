---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Model, Search And The Small Packages

One heading per production method the design changes, with the test file that covers it. A refactor moves tests with their subject, so most methods are covered by tests that run unchanged or move whole; new tests are for the fixture, the coverage findings and the classes a split creates.

Every test that passes today passes after, asserting the same value. The assertions whose expression changes while the value does not are listed in [../design/4-search.md](../design/4-search.md) and [../design/6-handoffs.md](../design/6-handoffs.md).

- [2-model.md](2-model.md) - the prompt, MistralProvider, the model request's parts and the date values
- [3-search.md](3-search.md) - GrepRequest, GrepNarrowing, SearchHit, MatchTally, NoteGrep and DailyNoteFormat
- [4-small-packages.md](4-small-packages.md) - settings, agents, commands, recorder and skills
- [5-callers.md](5-callers.md) - methods that change only to call a reshaped value, each with its test file
