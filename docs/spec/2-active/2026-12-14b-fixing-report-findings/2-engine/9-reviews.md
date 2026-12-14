---
created: 2026-12-14
updated: 2026-12-14
---

# Review Notes: Sub-spec 2, Engine

## Design Review

2026-12-14. Verdict: not ready. Ready after fixes, once the user settled E1, E2 and E6 to E10 and left E3 to E5 to their recommendations.

### Des-1: Commit 7 misses two test files and miscounts the publisher sites [fixed]

session-progress.test.ts:25 calls `.publisher()` and its Fn fields; panel-recorder.test.ts:23-110 calls the Fn fields on buildPublisher. Engine tests hold 16 positional constructions and 9 `silent()` calls, not 17.

Fixed: both test files are in design/5-layout.md's outside edits and commit 7; counts corrected in 7-tasks.md and unit-tests/4-test-helpers.md; E1 names the six outside files.

### Des-2: No test protects the tool order [fixed]

tool-catalogue.test.ts checks membership only, and the release-3 fixture is the system prompt, not TOOL_SCHEMAS.

Fixed: commit 4 first adds a test asserting the order, in unit-tests/6-changed-methods.md; the false claim is gone from 3-decisions.md, design/4-tools-and-binding-files.md, unit-tests/1-index.md and 7-tasks.md.

### Des-3: Stale docs have no replacement text [fixed]

5-asking-the-model.md (lines 7, 93, 134 and the diagram), AGENTS.md:59 and 4-the-turn.md's tools row and "dies with the turn" sentence were left stale.

Fixed: design/5-layout.md's Docs section gives the new text for each.

### Des-4: The unit-test plan has no heading for most changed methods [fixed]

TurnRunnerFactory, ModelService, ConversationTurnRunner, ToolCallExecutor, ToolDispatcher, NoteEditTool, SearchToolsService, SessionProgress and PanelRecorder had none, and two files disagreed on where tools tests go.

Fixed: unit-tests/6-changed-methods.md lists each with its test file; the tests-folder question is E10, and 2-new-turn-classes.md follows it.

### Des-5: aHarness cannot replace the helpers it claims to [fixed]

It lacked choiceOffered (harness-tools-choose.test.ts:34) and the 30 ms OpenedNoteWait, and left DailyNoteFinder unclear. Counts said 10 and 13; 17 engine test files build a HarnessToolsService.

Fixed: aHarness takes choiceOffered, commandWaitMs and dailyNoteFinder, with stated defaults; counts are 17 throughout.

### Des-6: Every decision is open [parked]

E1 is blocking and E2 to E9 are open; "engine/tests stays one folder" was an assumption resting on a reading of D9.

Parked: E1 to E10 in 3-decisions.md, the folder question as E10. Settled 2026-12-14: E3 to E5 by default, the rest by the user (E6: suppress all four loops; E9: inject the parts; E10: tests beside their classes).

### Des-7: Checked assumptions are still listed [fixed]

The suppression, searchEnabled and tool-order assumptions were checked, the last one false.

Fixed: removed from 3-decisions.md; the suppression fact lives in design/9-suppressions.md.

### Des-8: Interfaces disagree on SearchToolsService and the dispatcher's sites [fixed]

Three files described `reported` three ways, and 2-constructors.md said ToolDispatcher has two construction sites; it has one, turn-runner-factory.ts:158.

Fixed: all say `reported` becomes the private instance method recordFoundPaths, beside the existing static reportOf; the one site is named. ModelRequestFactory is built in modelServiceFor, per design/6-interfaces-publisher-and-model.md.

### Des-9: Four files over 120 lines [fixed]

Fixed: new interfaces split into design/6, 7 and 8; new-class tests into unit-tests/2 and 3; 3-turn-files.md and 3-decisions.md trimmed.

### Des-10: 3-decisions.md links a missing 9-reviews.md [fixed]

Fixed: this file.

### Des-11: E1 cites the wrong commit [fixed]

Fixed: E1 now blocks commit 7.

### Des-12: builders.ts's line count [fixed]

It is 251 physical lines, 208 by the report's count. Fixed in unit-tests/4-test-helpers.md.

## Build Review

2026-12-14. Verdict: no findings needing a fix. Ready for a PR once the manual check below has run. Coverage is in [8-test-coverage.md](8-test-coverage.md).

No findings: every deviation from the design is recorded in the design files and in 7-tasks.md's As Built.

### Checks

| Check             | Result                                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass, with four deviations written back: wiring builds TurnOpener and ToolDispatcherFactory; AskUserTool is a fifth part; commit 17 found nothing to suppress; commit 20 waits on sub-spec 4 |
| Unrequested edits | Pass: SearchToolsService's untested defaults went, since commit 2 left them unrun; three test helpers were extracted only to bring functions under 20 lines                                  |
| New branch tests  | Pass: every new class has its own test file and every new branch is covered; TargetNoteMover.followCommand's rebinding branch is reached through the engine tests                            |
| Leftovers         | Pass: no TODO, debug logging, local path or story number in the diff                                                                                                                         |
| Report            | Pass: bun run report lists only E3 to E6 and E8's suppression sites, TurnResult (E2, sub-spec 6) and note-opener.ts's clone (commit 20)                                                      |

### Open questions

- The manual check after commit 14 has not run: `./install` into a test vault, then a turn that edits a note, one that answers from a search and one that loads a skill, comparing progress lines, spend and retargets with main. It needs a person at Obsidian.

### Pre-existing

- tool-dispatcher.ts: no test reaches an open granted on a note that will not resolve ("not editable yet"), nor an edit published while no note is bound. Both were uncovered on main.
- session-progress.ts: publishRunningLow and the instructions Notice are uncovered. Sub-spec 3 owns the file.

## For The Parent Spec

This session may not edit the parent's files. E2 is settled for sub-spec 6, so 6-wiring-and-gate/1-index.md needs a line adding the TurnResult to TurnEnding rename to sub-spec 6's scope, and the parent's D4 table one for TurnResult. E1 lands here, so sub-specs 3 and 5 should know their session-progress.ts, panel-recorder.ts and both tests change under them.

The build adds three things for the parent:

- 5-progress.md should record sub-spec 2 as built, with commit 20 waiting on sub-spec 4's MarkdownViews.findShowing.
- Sub-spec 6 takes the suppression list in design/9-suppressions.md as it stands; the TurnRunnerFactory row now covers 12 parameters.
- The parent's D16 test-helper note can name the two fixture classes in src/testUtils/engine/.
