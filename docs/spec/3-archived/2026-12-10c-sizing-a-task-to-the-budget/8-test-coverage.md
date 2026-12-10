---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Test Coverage

Every new branch has a unit test, and each guarded branch was checked by deleting it and watching one case fail. Markers: [y] covered directly, [n] not covered, [i] indirect.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Runner["ConversationTurnRunner [Engine Turn]<br/>endExhaustedTurn [new]"]
    Model["ModelService [Engine Turn]<br/>askModelWithToolsOff [new]"]
    Ending["TurnEndingService [Engine]<br/>endTurnAsExhausted [new]"]
    Outcomes["TurnOutcomes [Engine Turn Ending]<br/>exhaustedAfterSummary [new]"]
    Provider["MistralProvider [Model Providers]<br/>complete, toolChoice"]
    Budget["BudgetMessage [Model Prompt]<br/>build, spent state"]
    Panel["SessionPanel [Session Views]<br/>runTurn"]
    Reducer["PanelReducer [Session Models]<br/>turnExhausted [new]"]
    Section["TranscriptTurnSection [Session Transcript]<br/>closesWithTheModelsOwnWords"]
    History["HistoryTurn [Model History]<br/>ENDINGS_WITH_REPLY"]

    Runner --> Model
    Runner --> Ending
    Ending --> Outcomes
    Model --> Provider
    Model --> Budget
    Panel --> Reducer
```

Arrows: uses-relationship (client to supplier).

## ConversationTurnRunner (Engine Turn)

### run and endExhaustedTurn

```text
run()
  [y] loop until the budget is spent, as before
  [y] cancelled before the summary request: endTurnAsCancelled, no request
  [y] otherwise: askModelWithToolsOff(budget with 0 left), then endTurnAsExhausted
```

- conversation-turn-runner-endings.test.ts: the summary request block, the cancelled-before block, and "when the turn ends before running out".

Gaps: none.

## ModelService (Engine Turn)

### askModel and askModelWithToolsOff

```text
[y] askModel: ask(budget, auto)
[y] askModelWithToolsOff: ask(budget, none), tools still listed
```

- conversation-turn-runner-endings.test.ts: "sends tool choice none, with the turn tools still listed" and "sends tool choice auto on an ordinary turn step".

Gaps: none.

## TurnEndingService (Engine)

### endTurnAsExhausted

```text
endTurnAsExhausted(answer, max, notesWritten)
  [y] cancelled mid-flight: endTurnAsCancelled
  [y] failed: exhausted with the steps-list line
  [y] tool calls: exhausted with the steps-list line
  [y] blank text: exhausted with the steps-list line
  [y] a written-out tool call: exhausted with the steps-list line
  [y] text: append the summary, exhaustedAfterSummary
```

- conversation-turn-runner-endings.test.ts: one block per row, the three no-summary replies through describe.each.

Gaps: none.

## MistralProvider (Model Providers)

### complete

```text
[y] tool_choice = toolChoice, auto by default
```

- mistral-provider.test.ts: the tool choice block. The two eval wrappers each have a forwarding test.

Gaps: none.

## BudgetMessage (Model Prompt)

### build

```text
[y] callsLeft 0: spent line, then the two spent lines
[y] running low: count line, then the three low lines
[y] otherwise: count line, then the five room lines
```

- budget-message.test.ts: one test per line of each state, and the names-no-tool test over all three.
- transcript-step-request.test.ts: the spent budget line.

Gaps: none.

## PanelReducer, SessionPanel And PanelRecorder (Session, Eval Run)

```text
reduce(turnExhausted)
  [y] summary: assistant entry, then the error entry
  [y] no summary: the error entry alone
runTurn and recordResult
  [y] exhausted: dispatch turnExhausted, notice the harness line alone
```

- panel-reducer.test.ts, SessionPanel.test.tsx, panel-recorder.test.ts.

Gaps: the panel's exhausted branch without a summary is reached only through the reducer test.

## TranscriptTurnSection And HistoryTurn (Session Transcript, Model History)

```text
[y] closesWithTheModelsOwnWords: Exhausted keeps the tail whole
[y] withOnlyUtteranceAndReply: an exhausted turn ending on its summary keeps it
[i] an exhausted turn ending on a tool result keeps the fixed line, the existing test
```

- transcript-step-response.test.ts and history-turn.test.ts.

Gaps: none.

## GivenParser And EvalSettings (Eval Case, Eval Run)

```text
[y] turn_step_budget given: read as the case's budget
[y] absent: null, and the suite's 20
[y] not a number: fails naming the field
```

- eval-case-parser.test.ts and eval-settings.test.ts.

Gaps: none.
