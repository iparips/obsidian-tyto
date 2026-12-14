---
created: 2026-12-14
updated: 2026-12-14
---

# Reviews

## Design Review

One round, by a fresh reviewer in a subagent, 2026-12-14. Verdict before fixes: not ready, checks 2, 3, 5, 6 and 9. Every finding below was checked against the code before it was fixed.

- Des-1 [fixed] StreamMedians' method was describe here and describeFigures in sub-spec 5, which had renamed it to match this design's first draft. Now describeFigures throughout. stream-medians.ts gains Seconds and TokenRate imports rather than keeping them, and TranscriptMetadata keeps its ", piece" mapping rather than a join.
- Des-2 [fixed] session-progress.ts line 35 is the running-low warning lambda, not the turn-move one, which is tested. The new case publishes a warning.
- Des-3 [fixed] The index listed 0-prompt-build.md and 9-reviews.md before they existed, and showed the design unreviewed. Both written; status table updated; 0-prompt-design.md marked spent.
- Des-4 [fixed] The unit-test plan had no heading for EntryPorts or for the reshaped methods. Each now has one, saying which existing cases cover it; HistoryEntry.test's 17 renders change to ports.
- Des-5 [fixed] Construction sites unnamed. TranscriptTurnSection builds TurnStepHistoryReader in its constructor and TranscriptTurnStep per turn; TranscriptTurnStep builds the request and response. The family signatures are written out.
- Des-6 [fixed] Asker is not exported from session's index, and the index never exported TurnSpendReport. useEngineEvents' import of it moves to models/panel-state.
- Des-7 [fixed] D3.2's wiring lines were incomplete: lines 180 and 214 and session/index.ts line 1 added; counts agree at seven wiring lines.
- Des-8 [fixed] The import-line count was an assumption and wrong: eight evals files and transcript-documents.ts, nine in all.
- Des-9 [fixed] panel-reducer.test's aProgressLine returns an action, so its cases wrap the shared builder in one.
- Des-10 [fixed] The held commits had no place in the order. H1 follows step 4, H2 opens step 8, H3 joins step 12; the instruction describe has a home if D3.2 is declined.
- Des-11 [fixed] LocalTimestamp's offset is reached only by stubbing formatToParts to return no zone name, as the reviewer's scratch test showed; both files now say so.
- Des-12 [fixed] Counts: 21 actions, ten long test functions, eleven comments under D3.7. 1-overview.md's views folders gain views/history in step 2.
- Des-13 [parked, since answered] D3.1 to D3.7 were open for the user. All are now resolved in 3-decisions.md, with D3.8 added by the user; D3.2's wiring edits were approved with it.

## Parent Files

No parent file was edited. Three notes for the user:

- The parent's 3-session/1-index.md Hands On promised TranscriptMetadata's streamMedians through session's index. That shape does not fit the harness, which holds provider calls and no TranscriptSource; this sub-spec's index now names StreamMedians.describeFigures instead.
- D3.8, the user's 60-line limit for .tsx functions and the rule keeping hooks out of .tsx files, edits eslint.report.config.mjs, which sub-spec 1 owned and has already built. design/7-suppressions.md gives the block and hands it to sub-spec 6, which promotes the rules; the parent's decisions should record it.
- 7-the-panel.md and 1-overview.md sit outside this folder, so the design words their changes and the build applies them.
