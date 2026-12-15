---
created: 2026-12-14
updated: 2026-12-14
---

# Tasks

The build starts once sub-spec 1 has merged, in its own worktree. Each commit leaves bun run test, typecheck and lint green. Moves come first and alone, so every later diff shows only what changed.

## Build Order

1. Folders, by git mv and import lines only, per [1-design/03-folders.md](03-folders.md). The reducer trio moves to panel-reducer/. transcript-record.ts splits into the five record/ files, and PanelItems, Asker and CallsOfStep move to files of their own, each class byte for byte. The views move to views/history/. Tests move beside their subjects. Outside session, only these import lines change: src/testUtils/evals/run/panel-recorder.ts; the seven files naming ProviderCall, which are run/run-record.ts, spend/run-spend.ts, spend/tests/run-spend, spend-json and case-spend, page/tests/spend-markdown and summary-markdown; and src/testUtils/transcript-documents.ts.
2. docs/developer/architecture/7-the-panel.md: the Session's Folders table and placement test, and the Two Lists cell, as 03-folders.md words them. docs/developer/architecture/1-overview.md lines 148 to 150 list views' folders: add views/history.
3. Mechanical fixes: the unread exports dropped, as 04-panel-state.md, 05-transcript.md and 06-views.md list them; the Fn renames, changeFn, markdownRenderFn, resolveFn, handlerFn, and listenerFn and resolveFn in the tests (D7); TurnSpendReport kept in panel-state only (D17); partNamed deleted.
4. ProgressEntries.withOpenProgress, then H1 below, so the reducer test splits once. Then the record groups of D3.4: StepPosition, StepRanges, RecordedRequest, RecordedResponse and TranscriptRecord, with every reader's path.
5. StreamMedians.describeFigures, with its tests, and TranscriptMetadata calling it. Tell sub-spec 5 once merged: its C13 waits on this.
6. FencedListItem, TranscriptStepRequest, TranscriptStepResponse, and TranscriptTurnStep built per turn.
7. TurnStepHistoryReader, and TranscriptTurnSection's step reading next.
8. H2 below, so the SessionPanel split has one less describe to place. Then test helpers: SessionPanelHarness, panel-entries.ts's builders, the transcript fixture builders, the Web Audio fakes, the SessionPanel, transcript-repository and session-snapshot splits, and the test loops as forEach, per [1-design/07-test-helpers.md](07-test-helpers.md).
9. useTurnRunner and TurnRunnerPorts, with useTurnRunner.test.
10. EntryPorts through HistoryList, HistoryTurn and HistoryEntry.
11. CopyButton, with CopyButton.test, in PanelHeader and HistoryEntry.
12. The coverage tests in [1-design/09-unit-tests.md](09-unit-tests.md), TytoOwl's fallow-ignore-next-line (D3), and fallow-ignore comments for any member type-aware fallow still reports.

## Held For Review

Each builds only at its place in the order above, and only as the user answered in [1-design/11-decisions.md](11-decisions.md), or by its recommendation if left unanswered.

- H1, D3.1, taken: the five family unions and reducers.
- H2, D3.2, taken: delete InstructionListeners, onInstructions, the 'instructions' action, session/index.ts line 1, wiring's lines 8, 29, 180, 185, 205, 214 and 242 of session-panel-props-builder.ts, and SessionPanel.test's instruction-files describe.
- H3, D3.6, taken: the two v8 ignore next comments, with step 12.

D3.3 and D3.5, and D3.7's one remaining case, add nothing to this build: their accepted rows in [1-design/08-suppressions.md](08-suppressions.md) are sub-spec 6's.

## Done When

- reports/priorities.md, regenerated after the build, lists no src/session finding outside 1-design/08-suppressions.md's rows.
- bun run verify passes.
- The panel checks in [../../../1-requirements/3-acceptance-criteria.md](../../../1-requirements/3-acceptance-criteria.md) pass against a real vault: a spoken edit, a question that parks and resumes, and the history and owl rendering. Also copy a transcript and cancel a turn, the two paths CopyButton and useTurnRunner reshape.
