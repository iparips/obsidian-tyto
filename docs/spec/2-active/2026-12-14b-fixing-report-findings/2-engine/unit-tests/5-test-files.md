---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: The 30 Engine Test Files

## Findings Each Fix Clears

Report numbers are T-numbers in reports/priorities.md. "D11" means the finding is a file over 120 lines and under 240, which sub-spec 1's test limit clears with no edit here.

| Test file (src/engine/tests/)                                                                                           | Findings                                             | Fix                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| T1 edit-engine.test.ts                                                                                                  | 802 lines; 7 long functions                          | Split in five; publisher setups use aProgressPublisher; line 727's skill vault moves into the fixture |
| T5 conversation-turn-runner-endings.test.ts                                                                             | 336 lines; max-params 150, 263; `resolve` 433        | Split in two; E8's answeringByToolChoice; resolveFn                                                   |
| T6 edit-engine-harness.test.ts                                                                                          | 947 lines; beforeEach 64                             | Split in five; the beforeEach becomes the fixture's                                                   |
| T11 edit-engine-model-chosen.test.ts                                                                                    | 485 lines; engineOf 94; `buildChoice` 95             | Split in three; engineOf uses aProgressPublisher; buildChoiceFn                                       |
| T12 harness-tools-grep, T16 -resolve-date, T19 -glob, T20 -read, T32 -choose, T33 -grep-span, T34 -open, T79 -list-tags | toolsOf, 24 to 26 lines; D11                         | aHarness                                                                                              |
| T18 conversation-turn-runner-answer-correction.test.ts                                                                  | beforeEach 58, 21 lines; D11                         | aHarness                                                                                              |
| T30 edit-engine-chosen-note.test.ts                                                                                     | harnessOf 72, 23 lines; D11                          | aHarness with the registry's app                                                                      |
| T31 edit-engine-missing-argument.test.ts                                                                                | anEngineWith 44, 25 lines; D11                       | aProgressPublisher                                                                                    |
| T41 conversation-turn-runner-budget.test.ts                                                                             | 54, 24 lines; D11                                    | aProgressPublisher                                                                                    |
| T44 edit-engine-cancellation.test.ts                                                                                    | `resolve` 45, 117; D11                               | resolveFn                                                                                             |
| T47 edit-engine-call-timing.test.ts                                                                                     | `resolve` 72, 222; D11                               | resolveFn                                                                                             |
| T51 edit-engine-unbound.test.ts                                                                                         | 241 lines                                            | aProgressPublisher at line 97 takes it under 240; split only if not                                   |
| T61 edit-engine-model-call-reports.test.ts                                                                              | beforeEach 21, 30 lines; `resolve` 90                | aProgressPublisher; resolveFn                                                                         |
| T84 edit-engine-date-message.test.ts                                                                                    | harnessClockedAt 23, 25 lines                        | aHarness({ now })                                                                                     |
| T92 edit-engine-read-several.test.ts                                                                                    | runTurnCalling 42, 23 lines                          | aProgressPublisher                                                                                    |
| T60 target-note-writer.test.ts                                                                                          | 311 lines                                            | Split in two                                                                                          |
| T55, T65, T75, T80, T85, T93, T102                                                                                      | D11 only                                             | None                                                                                                  |
| T2 src/testUtils/builders.ts                                                                                            | anEngine CRAP 37, 38 lines, complexity 11; 208 lines | 4-test-helpers.md                                                                                     |

That is the 30 engine test files the parent counts, plus builders.ts.

Every call site that changes with a constructor (anEngine's 20 callers, the 17 HarnessToolsService builds, CurrentTurnRepository's tests) changes setup only. No assertion changes.

## The Splits

Each split goes along existing describe blocks. Where a file's setup ran past 100 lines, it moves into a fixture class in src/testUtils/engine/, built fresh in each file's beforeEach and read as `f`: HarnessEngineFixture for edit-engine-harness's halves, ModelChosenEngineFixture for edit-engine-model-chosen's. The other three splits copy their short setup, since fallow's clone check skips test files. Line ranges are as of the design. A split happens where the file sits then; commit 19 moves both halves to their class's folder.

| Today                                    | New files                                                                                                                                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| edit-engine.test.ts                      | edit-engine.test.ts (25-137, 546-618, 988-end), edit-engine-tool-calls.test.ts (138-279), edit-engine-edit-applies.test.ts (280-545), edit-engine-skills-edit.test.ts (619-799), edit-engine-skills-search.test.ts (800-987)          |
| edit-engine-harness.test.ts              | edit-engine-commands.test.ts (157-277, 478-648), edit-engine-step-moves.test.ts (278-477), edit-engine-answer-from-search.test.ts (649-897), edit-engine-lookups.test.ts (898-993, 1159-end), edit-engine-retarget.test.ts (994-1158) |
| edit-engine-model-chosen.test.ts         | edit-engine-model-chosen.test.ts (43-300), edit-engine-model-chosen-refused.test.ts (301-530), edit-engine-asking.test.ts (531-end)                                                                                                   |
| conversation-turn-runner-endings.test.ts | conversation-turn-runner-endings.test.ts (25-300), conversation-turn-runner-endings-refused.test.ts (301-end)                                                                                                                         |
| target-note-writer.test.ts               | target-note-writer.test.ts (46-256), target-note-writer-reading.test.ts (257-end)                                                                                                                                                     |

The builder checks each new file is at most 240 lines by the report config's count, and moves a further describe where one is not. Before and after each split, the count of its in the family is the same, so no test is dropped or duplicated.

edit-engine-harness.test.ts is named for the harness tools it drives; its halves are named for what each describe exercises, since "harness" no longer says which half holds which test.
