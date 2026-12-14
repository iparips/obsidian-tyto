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

## Build Review

Self-review, 2026-12-14, after the last build step was green. Verdict: six findings, all fixed; the build is ready for the PR. Coverage is in [8-test-coverage.md](8-test-coverage.md).

### Build-1: A builder in an expected value [fixed]

SessionPanelRecording.test's two-dispatch case built its expected record with aPanelTurn and aChoiceEntry, as design/6-test-helpers.md asked. A builder in an assertion hides what the case expects, against the code-unit-tests skill.

Fixed: the record is a plain constant, DECLINED_CHOICE_TURN, beside the describe; the design row now says so.

### Build-2: progress-entries.test over the test file limit [fixed]

The regenerated report gave progress-entries.test 277 counted lines against 240, a split the design had not foreseen.

Fixed: progress-entries-spend.test takes the charged and provider-call describes.

### Build-3: The markdown render mock's names [fixed]

entry-markdown-render.test's mock named its parameter importOriginal and its fields load and unload, three naming findings the suppressions list does not carry.

Fixed: importOriginalFn, methods in place of fields, and a hoisted unloadFn the case asserts on.

### Build-4: Dropping RestoreSessionFn's export leaked a private type [fixed]

fallow reported a private-type leak on SessionView's constructor once the export went, at session-view.tsx line 33.

Fixed: the type is inlined into the constructor parameter, with its comment.

### Build-5: The moved Web Audio fakes drew unused-member findings [fixed]

fallow analyses src/testUtils as source, so FakeAnalyser and FakeAudioContext's members read as unused once they left the test file.

Fixed: both take the file-level fallow-ignore the other fakes there carry, with its reason.

### Build-6: useEngineEvents counted eight subscriptions [fixed]

After D3.2 removed the instructions channel, the comment above useEngineEvents still said eight.

Fixed: seven.

### Checks

| Check             | Result                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| Design delta      | D3.1 to D3.7 built as answered, D3.8 handed on. Departures are written into the design files, listed in the PR |
| Unrequested edits | Pass: every changed line traces to a design row, a report finding, or a finding above                          |
| New branch tests  | Pass: every design case written, and every new branch reached, per 8-test-coverage.md                          |
| Leftovers         | Pass: no TODO, debug logging, local path or story number in the diff                                           |
| Report            | Every src/session finding left is a design/7-suppressions.md row, or a .tsx component under D3.8's 60 lines    |
| Moved code        | Renames below 100% similarity differ by import lines, the D3.4 groups, or a split the design names             |

### Open questions

- The parent's panel checks against a real vault, plus copying a transcript and cancelling a turn, need Ilya at Obsidian with a microphone; the build did not run them.

### Pre-existing

- session-file-store.test lines 39 and 115 assert against aSnapshot(), a builder in an expected value.
