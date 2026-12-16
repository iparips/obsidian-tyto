---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Sub-spec 2, Engine

A refactor mostly moves tests with their subject. New tests are for the classes a split creates and for the three coverage findings that name reachable code. The checks a person runs by hand are the parent's [1-requirements/3-acceptance-criteria.md](../../../../1-requirements/3-acceptance-criteria.md); this sub-spec adds none.

- [2-new-turn-classes.md](2-new-turn-classes.md) - TurnOpener, ModelRequestFactory, ModelCaller, SilentTurnProgressPublisher and UtteranceQueue: pseudocode and outlines
- [3-new-dispatcher-classes.md](3-new-dispatcher-classes.md) - ToolCallGate, AnswerFromSearchTool, SkillLoadTool and TargetNoteMover
- [4-test-helpers.md](4-test-helpers.md) - src/testUtils/engine/: anEngine reshaped, aHarness and aProgressPublisher
- [5-test-files.md](5-test-files.md) - each of the 30 engine test files: what clears its findings, and the five splits
- [6-changed-methods.md](6-changed-methods.md) - every changed production method, and the test file that covers it

## Tests That Move Unchanged

- Tests of a renamed class rename with it: harness-results.test.ts becomes tools/outcomes/tests/harness-tool-outcomes.test.ts, and any test naming SearchAnswerVerdict names ReplyCorrection.
- tool-catalogue.test.ts moves to tools/schemas/tests/. It checks membership, not order, so commit 4 adds one test there asserting TOOL_SCHEMAS's names in today's order; see 6-changed-methods.md.
- current-turn-repository.test.ts constructs through `new TargetResolved(aResolvedNote(...))` and `new NoNoteBound()` where it passed a note or null.

## Coverage Findings

| File                       | Finding                      | Fix                                                                                           |
| -------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------- |
| turn-progress-publisher.ts | line 34, untested lambdas    | SilentTurnProgressPublisher's test                                                            |
| utterance-queue.ts         | line 17, untested catch      | utterance-queue.test.ts                                                                       |
| model-service.ts           | line 38, default nowMsFn     | Moves into ModelCaller; wiring relies on it and engine-factory.test.ts runs a turn through it |
| turn-runner-factory.ts     | lines 45, 50, default askers | Deleted (E7)                                                                                  |
| target-resolution.ts       | line 75, instructions_3      | Deleted (E7)                                                                                  |
