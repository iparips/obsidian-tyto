---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Model Unit Tests

## BudgetMessage

Test file: src/model/prompt/tests/budget-message.test.ts.

### build

```text
if budget.callsLeft == 0: lines = SPENT built with the allowance
else lines = [countLine(budget), ...(budget.runningLow ? RUNNING_LOW : ROOM_LEFT)]
return ChatMessage.system(lines.join('\n'))
```

```text
the turn has room left
  opens on the count line with the calls left, the allowance and the batch cost
  tells the model to size the task: one call per search, two per note read and changed
  tells it most tasks fit and not to mention the budget
  tells it to ask only before its first tool call, past twice the calls left, naming Turn step budget and a number
  keeps the search-what-fits advice for a question
  tells it to start changes that may not fit, and that it will be asked what changed
the turn is running low
  opens on the same count line as room left for the same counts
  says it is about to run out
  tells a question to answer now, saying what it did not search and naming a number when that leaves it unanswered
  tells changes to keep going and not stop to report
the turn has no calls left
  says all of the allowance is spent and no tool can be called
  leaves out the count line and the batching advice
  asks for what was done and what is left, counting a change only where a tool result shows it applied
  asks for the number to raise Turn step budget to, and says asking again would finish it
in every state
  names no tool, so it reads the same with search off
```

Each line asserts the exact sentence from design/2-prompt-text.md, as today's tests do, so a wording change shows in the diff.

## MistralProvider

Test file: src/model/providers/tests/mistral-provider.test.ts.

### complete

```text
payload.tool_choice = toolChoice, defaulting to 'auto'
```

```text
no tool choice given
  sends tool_choice auto
tool choice none
  sends tool_choice none
  still sends the tools
```

## HistoryTurn

Test file: src/model/history/tests/history-turn.test.ts.

### withOnlyUtteranceAndReply

```text
storesReply = ending in ENDINGS_WITH_REPLY (now with Exhausted)
reply = last is model text with no calls and storesReply ? last : the fixed ending line
```

```text
an exhausted turn
  whose last message is the model's summary
    keeps the utterance and the summary
  whose last message is a tool result
    keeps the utterance and the fixed line, the turn ran out of steps
```
