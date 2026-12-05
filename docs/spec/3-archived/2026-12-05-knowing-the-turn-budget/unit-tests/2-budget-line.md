---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Budget Line

The counter, the message, and the runner that carries one to the other.

## IterationCounter

src/engine/tests/iteration-counter.test.ts.

### budget

```text
callsLeft = remaining(); allowance = max(); batchedCallCost = BATCHED_CALL_COST
runningLow = isRunningLow()   // 0 < remaining <= WARN_AT_REMAINING
```

```text
nothing spent
  states 20 left of 20, at a batch cost of 0.5, not running low
six single calls spent
  states 14 left of 20
a batch of four spent
  states 17 left, rounding the half-call up as spent() does
a counter built with an allowance of 50
  states 50 as the allowance, so the user's setting reaches the model
three left
  is running low
four left
  is not running low
read twice past the threshold
  is running low both times, unlike justRanLow
```

### justRanLow

```text
crossing the threshold
  still returns true once, after budget() has been read
```

## BudgetMessage

src/model/prompt/tests/budget-message.test.ts (new).

### build

```text
first line = calls left of allowance + cost of first and further calls
second line = runningLow ? answer-now line : fit-what-you-can line
```

```text
room left
  states the calls left and the allowance from the budget
  states the batch cost from the budget, not a constant
  tells the model to search what fits and say what it did not search
running low
  says the turn is about to run out
  tells the model to stop searching and answer from what it has
either state
  opens on the same first line for the same counts
  names no tool, so it reads the same with search off
```

## PromptFactory

src/model/prompt/tests/prompt-factory.test.ts; aRequest gains a budget from aTurnBudget.

### build

```text
a request carrying a budget
  builds the budget message from it
  leaves the date message as today's text, with no count in it
```

## ModelRequestParts

src/model/prompt/tests/prompt-factory.test.ts.

### asMessagesAround

```text
any request
  sends the budget message after the date and before the note context
```

## ConversationTurnRunner

src/engine/tests/conversation-turn-runner-budget.test.ts (new), set up as conversation-turn-runner-answer-correction.test.ts is, with a complete mock recording the messages of each call.

### runTurnStep

```text
budgetSent(step) = messages of call <step> whose content opens "This turn has"
```

```text
the first request of a turn
  states 20 of 20 calls left
a turn that has spent six single calls
  states 14 of 20 in its seventh request
a turn whose spend crosses the threshold
  tells the model to stop searching in the request after the crossing
  publishes the running-low progress line once, as today
a reply sent back for correction
  counts the correction in the next request's calls left
```
