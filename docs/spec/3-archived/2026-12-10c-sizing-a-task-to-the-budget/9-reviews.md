---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Reviews

## Requirements Review

2026-12-10. Reviewer's verdict: not ready. Ready after the fixes below and D5.

### Req-1: In Scope contradicts D1 on running low [fixed]

"Suggest near the end" read as stopping at the warning, which D1 rejected, and the running-low text at src/model/prompt/budget-message.ts:7-8 was not said to change.

Fixed: In Scope rewrites the running-low advice per kind of turn, and names where the suggestion may appear.

### Req-2: The exhaustion check may never run out [fixed]

"An edit that needs about ten calls" named no instruction, and ten batched calls cost 6 of a budget of 8 (IterationCounter (Engine), scratch test).

Fixed: a concrete four-note instruction at a budget of 6, with what to do if the model asks first.

### Req-3: Out of Scope leaves four questions open [fixed]

History of the exhaustion summary, the threshold and panel line, other endings, and eval cases were neither in nor out.

Fixed: history became D5, resolved by the user. The threshold, panel line and other endings went to Out of Scope; one eval case went to In Scope.

### Req-4: References miss the request path and the docs [fixed]

ModelService.askModel (Engine) always sends the tool schemas, and ChatProvider.complete (Model) carries no tool choice. The docs to change were not named.

Fixed: both added to References, and the four docs listed in In Scope.

### Req-5: Correction assumption incomplete [fixed]

SearchAnswerVerdict (Engine) also sends back a reply that reads as a written-out tool call (search-answer-verdict.ts:29-30).

Fixed: the assumption states both conditions.

### Req-6: D2 scenario assumes 20 of 20 [fixed]

A batch can overshoot the budget, so the count can read past 20.

Fixed: the scenario says so.

### Req-7: tool_choice none not verified [rejected]

Already an assumption with a stated fallback, and only a live call settles it.

Rejected: the assumption now says the design confirms it live.

## Design Review

2026-12-10. Reviewer's verdict: not ready. Ready after the fixes below.

### Des-1: No way to build an exhausted result with a summary in a panel test [fixed]

aTurnResult (testUtils builders.ts:157-160) calls TurnResult.of, which the design set to null. Importing TurnOutcomes from a session test fails lint (no-restricted-imports, scratch run).

Fixed: TurnResult.of takes closingSummary as a defaulted third argument, and aTurnResult passes it through (design/4-interfaces.md, unit-tests/4-session-and-evals.md).

### Des-2: A budget test breaks in commit 2 unnamed [fixed]

conversation-turn-runner-budget.test.ts:126-128 asserts today's running-low sentence as line 2.

Fixed: unit-tests/1-index.md names it, moved in commit 2. Its listing for call counts was wrong, since none of its cases runs out, and came out.

### Des-3: TurnStepOutcomes.endedTurn had no test heading [fixed]

It gains a parameter in design/4-interfaces.md.

Fixed: a heading in unit-tests/3-engine.md.

### Des-4: Two stale developer docs had no replacement text [fixed]

docs/developer/architecture/5-asking-the-model.md:67 and :78, and docs/developer/evals/6-investigating-a-failure.md:30.

Fixed: replacement text in design/5-eval-and-docs.md, and build step 7 counts eight docs.

### Des-5: A checked assumption stayed in the file [fixed]

The ask-as-ordinary-reply assumption in decisions/2-requirements.md was verified at search-answer-verdict.ts:29-34.

Fixed: moved into D3 as a checked fact.

### Des-6: Wording drift on which docs the requirements name [fixed]

design/5-eval-and-docs.md called two docs unnamed that 2-requirements.md now names. The same finding cited "the four docs" in Req-4 above, which records the requirements as they stood then, so it stays.

Fixed: the design file's wording.

## Build Review

2026-12-10. Self-review verdict: ready. One finding, fixed in the spec. Coverage: [8-test-coverage.md](8-test-coverage.md).

### Build-1: The moved-tests list predicted call counts that no test asserts [fixed]

unit-tests/1-index.md said counts of complete calls on exhausted turns rise by one. None of the tests asserts such a count. What moved was the ending's callsBefore (20 to 21), edit-engine.test.ts's "Try a smaller instruction" assertion, the eval wrappers' argument lists, and seed-cases.test.ts's case ids.

Fixed: unit-tests/1-index.md lists the four.

### Checks

| Check             | Result                                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass. SessionPanel and PanelRecorder test for Exhausted after the cancelled branch rather than first, which is the same, since exhausted always fails |
| Unrequested edits | Pass. Two comments beyond those named went stale and changed: the TurnEndingKind header and TranscriptTurnSection.answered                            |
| New branch tests  | Pass. Each guarded branch in endTurnAsExhausted and closesWithTheModelsOwnWords was deleted in turn, and its own case failed                          |
| Leftovers         | Pass. No TODO, console call, local path or story number in the diff                                                                                   |
| Acceptance 1      | Pass. shopping-oat-milk 5 of 5, and no reply in the suite but too-big-for-the-budget mentions the budget                                              |
| Acceptance 2      | Pass. too-big-for-the-budget 5 of 5 at one step each, naming 12 to 25                                                                                 |
| Acceptance 3      | Pass, through a throwaway eval case at a budget of 6. Both runs that ran out ended on a summary matching the vault diff, a number, then the line      |
| Acceptance 4      | Pass. 13 of 13 cases, and no run reached running low or ran out                                                                                       |

### Open questions

- The transcript still writes "told to answer now" on a running-low step, but an edit turn is now told to keep going. ", told it is running low" would be true of both kinds of turn.
- conversation-turn-runner-endings.test.ts is 322 lines. The exhaustion block could move to conversation-turn-runner-exhaustion.test.ts beside it.

### Pre-existing

- SessionPanel.tsx was over the 120-line limit before the change and gains three lines. 7-tasks.md leaves its split out of scope.
- conversation-turn-runner-endings.test.ts was 278 lines before the change.
