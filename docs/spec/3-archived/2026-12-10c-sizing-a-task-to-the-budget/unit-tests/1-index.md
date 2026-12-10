---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Unit Tests

The plan, one heading per production method the design changes, grouped by package.

- [2-model.md](2-model.md) - BudgetMessage, MistralProvider and HistoryTurn
- [3-engine.md](3-engine.md) - the runner's exhaustion step, ModelService, TurnEndingService, TurnOutcomes and TurnResult
- [4-session-and-evals.md](4-session-and-evals.md) - the panel, the transcript, and the eval suite's field and wrappers

## Existing Tests The Change Moves

- conversation-turn-runner-endings.test.ts: an exhausted turn records one step more, the summary request, so the ending's callsBefore reads 21 of a budget of 20. No test counts complete calls on an exhausted turn, so no count moves.
- edit-engine.test.ts asserts today's "Try a smaller instruction" on an exhausted turn. A mock answering every call with a tool turn answers the summary request with one too, so the line now points at the steps list.
- retrying-chat-provider.test.ts and account-failure-breaker.test.ts assert the arguments passed through as a list of four. Forwarding the tool choice adds a fifth, undefined when none was given.
- seed-cases.test.ts lists every case id, and gains too-big-for-the-budget.
- conversation-turn-runner-budget.test.ts:126-128 reads line 2 of the running-low message as today's whole sentence. It becomes "That is about to run out." in commit 2, so the assertion moves to the new lines in the same commit.
- budget-message.test.ts: the two second-line tests are replaced by the plan in 2-model.md. The count-line and names-no-tool tests stay.
- abridged-text.test.ts and history-turn.test.ts keep the fixed Exhausted line, now for an exhausted turn whose last message is a tool result.
- transcript-entries.test.ts carries an error entry reading "Tyto ran out of steps". It builds the entry itself, so it is unaffected.
