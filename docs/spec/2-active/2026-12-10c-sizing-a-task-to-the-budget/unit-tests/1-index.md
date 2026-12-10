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

- conversation-turn-runner-endings.test.ts and edit-engine.test.ts: a mock answering every call with a tool turn now gets one call more on an exhausted turn, the summary request. Counts of complete calls on those turns rise by one; the ending stays exhausted, since a tool turn is not a summary.
- conversation-turn-runner-budget.test.ts:126-128 reads line 2 of the running-low message as today's whole sentence. It becomes "That is about to run out." in commit 2, so the assertion moves to the new lines in the same commit.
- budget-message.test.ts: the two second-line tests are replaced by the plan in 2-model.md. The count-line and names-no-tool tests stay.
- abridged-text.test.ts and history-turn.test.ts keep the fixed Exhausted line, now for an exhausted turn whose last message is a tool result.
- transcript-entries.test.ts carries an error entry reading "Tyto ran out of steps". It builds the entry itself, so it is unaffected.
