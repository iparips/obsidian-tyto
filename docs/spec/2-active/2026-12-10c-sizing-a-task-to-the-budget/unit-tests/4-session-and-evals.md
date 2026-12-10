---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Session And Eval Unit Tests

## PanelReducer

Test file: src/session/tests/panel-reducer.test.ts.

### reduce, turnExhausted

```text
state = AskedEntries.turnEnded(state)
if summary: state = state.withEntry('idle', assistant summary)
return state.withEntry('idle', error 'chat' message)
```

```text
an exhausted turn with a summary
  adds an assistant entry with the summary, then an error entry with the message
  leaves the panel idle
an exhausted turn without a summary
  adds the error entry alone
```

## SessionPanel

Test file: src/session/views/tests/SessionPanel.test.tsx.

### runTurn

```text
exhausted and failed: dispatch turnExhausted with closingSummary and message, notifyFailed(message)
```

Built with aTurnResult(Outcomes.failure('chat', line), TurnEndingKind.Exhausted, summary), whose third argument is new.

```text
the turn comes back exhausted with a summary
  shows the summary above the ran-out line
  sends the notice the ran-out line alone
```

## PanelRecorder

Test file: src/testUtils/evals/run/tests/panel-recorder.test.ts.

### recordResult

```text
the turn comes back exhausted with a summary
  records the assistant entry and the error entry, as the panel does
```

## TranscriptTurnSection

Test file: src/session/transcript/tests/document/transcript-step-response.test.ts.

### closesWithTheModelsOwnWords

```text
the turn ran out and the summary request answered
  writes the summary as the last step's text
the turn ran out and the summary request failed
  writes no reply recorded after the wait
```

## turnBudgetLines

Test file: src/session/transcript/tests/document/transcript-step-request.test.ts.

```text
a step sent with no calls left
  writes the budget line naming tools off for the summary
```

## GivenParser

Test file: src/testUtils/evals/case/tests/eval-case-parser.test.ts.

### parse

```text
turn_step_budget given
  reads it as the case's budget
turn_step_budget absent
  reads null
turn_step_budget not a number
  fails naming given.turn_step_budget
```

## EvalSettings

Test file: src/testUtils/evals/run/tests/eval-settings.test.ts.

### build

```text
the case sets a budget
  uses it as maxTurnSteps
the case sets none
  uses EVAL_MAX_TURN_STEPS
```

## RetryingChatProvider And AccountFailureBreaker

Test files: retrying-chat-provider.test.ts and account-failure-breaker.test.ts in src/testUtils/evals/provider/tests.

### complete

```text
a tool choice given
  passes it to the wrapped provider, on a retry too
```
