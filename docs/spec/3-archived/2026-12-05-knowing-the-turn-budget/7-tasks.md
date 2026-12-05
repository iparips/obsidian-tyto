---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: Tasks

Build order for [5-design-budget-line.md](5-design-budget-line.md) and [5-design-prompt-text.md](5-design-prompt-text.md). Each numbered group is one commit; leave each in the tree for Ilya to commit. Run bun run test and bun run lint at the end of every group. Do not run bun run verify: it reformats the whole repo.

## Build Order

### 1. The budget value

1. Add src/model/turn-budget.ts, per [5-design-interfaces.md](5-design-interfaces.md).
2. Add IterationCounter.budget() and the private isRunningLow() both it and justRanLow() read.
3. Add aTurnBudget to src/testUtils/builders.ts.
4. Tests: the IterationCounter section of [unit-tests/2-budget-line.md](unit-tests/2-budget-line.md).

### 2. The budget message, on every request

ModelRequest cannot be built without a budget once it has one, so the message and its route land together.

1. Add BudgetMessage in src/model/prompt, with the text in [5-design-prompt-text.md](5-design-prompt-text.md). One template for the shared first line.
2. Append budget to ModelRequest and budgetMessage to ModelRequestParts. asMessagesAround sends it between the date and the note context. PromptFactory.build builds it from request.budget.
3. ModelService.askModel takes the TurnBudget and puts it on the request. ConversationTurnRunner.runTurnStep reads spend.iterationCounter.budget() and passes it.
4. Tests: BudgetMessage, PromptFactory, ModelRequestParts and ConversationTurnRunner in [unit-tests/2-budget-line.md](unit-tests/2-budget-line.md). The runner's go in a new src/engine/tests/conversation-turn-runner-budget.test.ts. The release 3 fixture test stays green untouched.
5. src/engine/tests/edit-engine.test.ts reads the date by its position from the end, so the new message moves it. Adjust only what the new message moves. edit-engine-date-message.test.ts filters by content and stays green untouched.

### 3. The transcript line

1. Append budget to TranscriptRepository.recordCall and RecordedTurnStep, carried through withCharge and withProgressLines.
2. ModelService.recordCall passes request.budget.
3. TranscriptTurnStep writes the budget line under the cited parts.
4. Tests: TranscriptRepository and TranscriptTurnStep in [unit-tests/3-prompt-text-and-transcript.md](unit-tests/3-prompt-text-and-transcript.md).

### 4. The grepping rule and the miss message

1. Replace the Grepping block in SearchSection with the text in [5-design-prompt-text.md](5-design-prompt-text.md). Leave the Tagging block as it is.
2. Narrow WORDS_NOT_TOPICS and the two foundNothing strings in SearchReport.
3. Tests: SearchSection and SearchReport in [unit-tests/3-prompt-text-and-transcript.md](unit-tests/3-prompt-text-and-transcript.md). Update the existing search-report cases whose expected text moves.

### 5. The seed case and the docs

1. Add evals/cases/questions-about-my-notes/recovery-by-tag.yaml, per the seed case section, with a rationale in the shape of the other question cases.
2. Update docs/developer/architecture/5-asking-the-model.md: the budget message in its sequence and in Message Order.
3. Do not run the evals. Every run is paid for; say the case is ready to run.
