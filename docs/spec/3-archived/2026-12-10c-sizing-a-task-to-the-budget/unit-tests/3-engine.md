---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Engine Unit Tests

## ConversationTurnRunner

Test file: src/engine/tests/conversation-turn-runner-endings.test.ts, through EditEngine as today. A mock answering tool turns until the budget is spent, then the scripted summary answer.

### run

```text
loop as today
if cancelled: ending = endTurnAsCancelled(notesWritten)
else ending = endTurnAsExhausted(await askModelWithToolsOff(budget()), max, notesWritten)
return recordEndingAndGetResult(ending)
```

```text
the turn runs out of steps
  the summary request
    sends tool choice none, with the turn's tools still listed
    sends the budget message with no calls left
    charges nothing, so the spend published stays at the budget
  the model replies with a summary
    records the ending as exhausted
    returns the summary as the closing summary
    fails with the short line, ran out of steps after the budget
    appends the summary to the history as the turn's last message
  the summary request fails
    records the ending as exhausted
    returns no closing summary
    fails with the line pointing at the steps list
    appends nothing to the history
  the model replies with tool calls despite tools off
    returns no closing summary, and appends nothing
  the model writes a tool call out as text
    returns no closing summary, and appends nothing
  the model replies with nothing
    returns no closing summary, and appends nothing
  the user cancels during the summary request
    records the ending as cancelled
    appends the cancelled note naming the notes written
  the user cancelled before the summary request
    makes no summary request
    records the ending as cancelled
the turn ends before running out
  makes no summary request
```

## ModelService

### askModelWithToolsOff

Covered by the runner's summary-request cases above, which read what complete received.

```text
return ask(budget, 'none'), the body askModel had, with complete given the choice
```

### askModel

```text
return ask(budget, 'auto')
```

```text
an ordinary turn step
  sends tool choice auto
```

The case lands in conversation-turn-runner-endings.test.ts beside the tools-off ones, so the two choices are read side by side.

## TurnEndingService

### endTurnAsExhausted

Covered by the runner cases above, one per row of the table in design/3-exhaustion-step.md.

```text
if answer cancelled: return endTurnAsCancelled(notesWritten)
summary = answer succeeded, is text, not blank and not a spoken tool call ? content : null
if summary null: return TurnOutcomes.exhausted(max)
append ChatMessage.model(summary)
return TurnOutcomes.exhaustedAfterSummary(max, summary)
```

## TurnStepOutcomes

### endedTurn

```text
return new EndedTurn(kind, outcome, closingSummary), closingSummary null by default
```

Covered by the runner's closing-summary assertions, which read it through TurnResult, and by every existing ending test, which passes two arguments and must still read null.

## TurnOutcomes

### exhausted and exhaustedAfterSummary

Covered by the runner's message assertions above: each builds one fixed sentence from the allowance.

## TurnResult

### ofEndedTurn and of

```text
ofEndedTurn copies closingSummary; of takes it, null by default
```

Covered by the runner's closing-summary assertions, and by EditEngine's failed-start test, which reads a result built through of.
