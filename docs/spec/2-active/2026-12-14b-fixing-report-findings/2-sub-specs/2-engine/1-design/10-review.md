---
created: 2026-12-14
updated: 2026-12-15
---

# Design Review: Sub-spec 2, Engine

## Design Review

2026-12-14. Verdict: not ready. Ready after fixes, once the user settled E1, E2 and E6 to E10 and left E3 to E5 to their recommendations.

### Des-1: Commit 7 misses two test files and miscounts the publisher sites [fixed]

session-progress.test.ts:25 calls `.publisher()` and its Fn fields; panel-recorder.test.ts:23-110 calls the Fn fields on buildPublisher. Engine tests hold 16 positional constructions and 9 `silent()` calls, not 17.

Fixed: both test files are in 1-design/06-layout.md's outside edits and commit 7; counts corrected in 1-design/08-tasks.md and 1-design/unit-tests/4-test-helpers.md; E1 names the six outside files.

### Des-2: No test protects the tool order [fixed]

tool-catalogue.test.ts checks membership only, and the release-3 fixture is the system prompt, not TOOL_SCHEMAS.

Fixed: commit 4 first adds a test asserting the order, in 1-design/unit-tests/6-changed-methods.md; the false claim is gone from 1-design/09-decisions.md, 1-design/05-tools-and-binding-files.md, 1-design/unit-tests/1-index.md and 1-design/08-tasks.md.

### Des-3: Stale docs have no replacement text [fixed]

5-asking-the-model.md (lines 7, 93, 134 and the diagram), AGENTS.md:59 and 4-the-turn.md's tools row and "dies with the turn" sentence were left stale.

Fixed: 1-design/06-layout.md's Docs section gives the new text for each.

### Des-4: The unit-test plan has no heading for most changed methods [fixed]

TurnRunnerFactory, ModelService, ConversationTurnRunner, ToolCallExecutor, ToolDispatcher, NoteEditTool, SearchToolsService, SessionProgress and PanelRecorder had none, and two files disagreed on where tools tests go.

Fixed: 1-design/unit-tests/6-changed-methods.md lists each with its test file; the tests-folder question is E10, and 2-new-turn-classes.md follows it.

### Des-5: aHarness cannot replace the helpers it claims to [fixed]

It lacked choiceOffered (harness-tools-choose.test.ts:34) and the 30 ms OpenedNoteWait, and left DailyNoteFinder unclear. Counts said 10 and 13; 17 engine test files build a HarnessToolsService.

Fixed: aHarness takes choiceOffered, commandWaitMs and dailyNoteFinder, with stated defaults; counts are 17 throughout.

### Des-6: Every decision is open [parked]

E1 is blocking and E2 to E9 are open; "engine/tests stays one folder" was an assumption resting on a reading of D9.

Parked: E1 to E10 in 1-design/09-decisions.md, the folder question as E10. Settled 2026-12-14: E3 to E5 by default, the rest by the user (E6: suppress all four loops; E9: inject the parts; E10: tests beside their classes).

### Des-7: Checked assumptions are still listed [fixed]

The suppression, searchEnabled and tool-order assumptions were checked, the last one false.

Fixed: removed from 1-design/09-decisions.md; the suppression fact lives in 1-design/07-suppressions.md.

### Des-8: Interfaces disagree on SearchToolsService and the dispatcher's sites [fixed]

Three files described `reported` three ways, and 03-constructors.md said ToolDispatcher has two construction sites; it has one, turn-runner-factory.ts:158.

Fixed: all say `reported` becomes the private instance method recordFoundPaths, beside the existing static reportOf; the one site is named. ModelRequestFactory is built in modelServiceFor, per 1-design/interfaces/1-publisher-and-model.md.

### Des-9: Four files over 120 lines [fixed]

Fixed: new interfaces split into 1-design/interfaces/; new-class tests into 1-design/unit-tests/2 and 3; 04-turn-files.md and 1-design/09-decisions.md trimmed.

### Des-10: 1-design/09-decisions.md links a missing 1-design/10-review.md [fixed]

Fixed: this file.

### Des-11: E1 cites the wrong commit [fixed]

Fixed: E1 now blocks commit 7.

### Des-12: builders.ts's line count [fixed]

It is 251 physical lines, 208 by the report's count. Fixed in 1-design/unit-tests/4-test-helpers.md.

## For The Parent Spec

This session may not edit the parent's files. E2 is settled for sub-spec 6, so 2-sub-specs/6-wiring-and-gate/index.md needs a line adding the TurnResult to TurnEnding rename to sub-spec 6's scope, and the parent's D4 table one for TurnResult. E1 lands here, so sub-specs 3 and 5 should know their session-progress.ts, panel-recorder.ts and both tests change under them.
