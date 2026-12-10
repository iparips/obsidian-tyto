---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Tasks

## Build Order

Each commit leaves bun run test and bunx tsc --noEmit green on its own.

1. Tool choice. ToolChoice, the optional complete parameter, MistralProvider sending it, and both eval wrappers forwarding it. Nothing passes none yet.
2. The budget message. The three states in BudgetMessage and the spent budget line in the transcript. The spent state is unreachable until commit 3, and its tests build the budget directly.
3. The exhaustion step in the engine. askModelWithToolsOff, endTurnAsExhausted, exhaustedAfterSummary, closingSummary on EndedTurn and TurnResult, and the runner's step after the loop. Update the call counts the summary request moves. The panel still shows the error entry alone, from the failed branch.
4. The panel and transcript. turnExhausted in PanelAction, PanelReducer, SessionPanel and PanelRecorder, and Exhausted in closesWithTheModelsOwnWords.
5. The history. Exhausted in ENDINGS_WITH_REPLY, and the comments named in design/5-eval-and-docs.md.
6. The eval case. given.turn_step_budget through ParsedGiven, EvalCase, GIVEN_KEYS and EvalSettings, then too-big-for-the-budget.yaml.
7. The docs: the eight in design/5-eval-and-docs.md, with the replacement text there.

Then run the acceptance criteria against a real vault, and the eval suite at the default budget.

## Out Of Scope

- Splitting SessionPanel.tsx, already over the 120-line limit at 121 lines of code before this change. Commit 4 adds a branch; the split is its own change.
- Sharing the result-to-action branch between SessionPanel and PanelRecorder, which duplicate it today.
- A "does not contain" assertion for eval replies. The acceptance check covers the suite's silence.
- Everything the requirements' Out of Scope names.

## References

### Spec

- [2-requirements.md](2-requirements.md) - the requirements
- [decisions/1-index.md](decisions/1-index.md) - D1 to D5 from the user, D6 to D10 from design
- [design/1-index.md](design/1-index.md) - the design

### Sites the design touches, as the tree stands on 2026-12-10

- src/model/providers/types.ts:21-27 - ChatProvider.complete
- src/model/providers/mistral-provider.ts:44-60 - complete and the tool_choice literal at 59
- src/testUtils/evals/provider/retrying-chat-provider.ts:25-35 - the wrapper's complete
- src/testUtils/evals/provider/account-failure-breaker.ts:23-31 - the wrapper's complete
- src/model/prompt/budget-message.ts:4-27 - ROOM_LEFT, RUNNING_LOW and build
- src/session/transcript/transcript-turn-step.ts:150-154 - turnBudgetLines
- src/engine/turn/model-service.ts:37-62 - askModel
- src/engine/turn/conversation-turn-runner.ts:36-43 - run, and the exhausted return at 42
- src/engine/turn/ending/turn-step-outcome.ts:12-36 - EndedTurn and TurnStepOutcomes.endedTurn
- src/engine/turn/ending/turn-outcomes.ts:20-30 - exhausted
- src/engine/turn/ending/turn-result.ts:8-24 - TurnResult
- src/engine/turn/ending/spoken-tool-call.ts - SpokenToolCall.inReply, reused on the summary
- src/engine/turn-ending-service.ts:66-90 - endTurnAsCancelled, beside which endTurnAsExhausted goes
- src/session/models/panel-action.ts:13 - the summary action, beside which turnExhausted goes
- src/session/models/panel-reducer.ts:24-36 - the summary and failed cases
- src/session/views/SessionPanel.tsx:80-99 - runTurn's branches
- src/testUtils/evals/run/panel-recorder.ts:61-68 - recordResult
- src/session/transcript/transcript-turn-section.ts:132-134 - closesWithTheModelsOwnWords
- src/model/history/history-turn.ts:8-12 - ENDINGS_WITH_REPLY
- src/model/history/abridged-text.ts:3-8 - ENDING_LINES
- src/model/history/turn-ending-kind.ts:6-7 - Exhausted
- src/testUtils/evals/case/case-groups.ts:2 - GIVEN_KEYS
- src/testUtils/evals/case/given-parser.ts:12-42 - ParsedGiven and parse
- src/testUtils/evals/case/eval-case.ts:5-26 - EvalCase
- src/testUtils/evals/run/eval-settings.ts:21 - maxTurnSteps
