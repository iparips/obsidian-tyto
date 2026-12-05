---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: Design Of The Budget Line

Every request carries a budget message (Model, new) right after the date message, built from a TurnBudget (Model, new) value the runner reads off the turn's IterationCounter (Engine). The prompt wording, the narrowed grepping rule, the tag step and the seed case are in [5-design-prompt-text.md](5-design-prompt-text.md).

## Behaviour Change

| Concern                        | Today                               | New                                                            |
| ------------------------------ | ----------------------------------- | -------------------------------------------------------------- |
| What the model knows of budget | Nothing                             | Calls left of the allowance, and the batch cost, every request |
| Running low, to the model      | Nothing                             | The budget message switches to "stop searching, answer now"    |
| Running low, to the panel      | One progress warning                | Unchanged                                                      |
| Messages per request           | System, history, date, note context | System, history, date, budget, note context                    |
| ModelService.askModel          | Takes nothing                       | Takes a TurnBudget                                             |
| Transcript Request block       | Cites the parts by version          | Also one budget line per turn step, never versioned            |
| System prompt and its fixture  | Unchanged                           | Unchanged                                                      |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine Turn]
    participant Counter as IterationCounter [Engine Turn Spending]
    participant Model as ModelService [Engine Turn]
    participant Prompt as PromptFactory [Model Prompt]
    participant Budget as BudgetMessage [Model Prompt, new]
    participant Transcript as TranscriptRepository [Session Transcript]
    participant Provider as ChatProvider [Model Providers]

    alt "Today"
        Runner->>Model: askModel
        Model->>Prompt: build
        Prompt-->>Model: ModelRequestParts
        Model->>Transcript: recordCall
        Model->>Provider: complete
        Note over Runner,Counter: spendOn publishes runningLowFn to the panel only
    else "Proposed"
        Runner->>Counter: budget [new]
        Counter-->>Runner: TurnBudget [new]
        Note over Runner,Counter: Read before each ask, so it reflects every step already charged
        Runner->>Model: askModel [new]
        Model->>Prompt: build
        Prompt->>Budget: build [new]
        alt "Room left"
            Budget-->>Prompt: calls left, batch cost, fit-what-you-can line
        else "Running low"
            Note over Budget: callsLeft is at or under WARN_AT_REMAINING
            Budget-->>Prompt: calls left, batch cost, answer-now line
        end
        Prompt-->>Model: ModelRequestParts with budgetMessage
        Model->>Transcript: recordCall [new]
        Note over Model,Transcript: The TurnBudget value is recorded on the step, not as a versioned part
        Model->>Provider: complete
        Note over Runner,Counter: spendOn still publishes runningLowFn once, as today
    end
```

Arrows: uses-relationship (client to supplier).

## How The Count Reaches The Request

The runner owns TurnSpend, so the runner reads the count and hands ModelService a value. ModelService never sees TurnSpend or IterationCounter.

1. ConversationTurnRunner.runTurnStep calls spend.iterationCounter.budget() before each ask.
2. It passes the TurnBudget to askModel, which puts it on the ModelRequest it already builds.
3. PromptFactory.build hands request.budget to BudgetMessage.build.
4. ModelService.recordCall passes request.budget to TranscriptRepository.recordCall.

TurnBudget is an interface in src/model, not a class. IterationCounter returns an object literal satisfying it, so engine constructs nothing from model outside src/wiring. Model owns the type because the message reading it is model's; engine already depends on model.

The allowance in the message is IterationCounter.max(), so it is the user's maxTurnSteps setting (default 20), not a constant. The batch cost is BATCHED_CALL_COST, read through the same value.

## What The Transcript Records

The budget message is not a PartName. A part is versioned by distinct text, and a count changing every step would add a version per step, each written into the appendix as a diff.

- RecordedTurnStep gains the TurnBudget the step was sent. TranscriptRepository.recordCall takes it as a new last parameter.
- TranscriptTurnStep writes it as one line in the Request block, under the cited parts: "- budget: 14 of 20 calls left", or "- budget: 3 of 20 calls left, told to answer now" when runningLow.
- The message text is a pure function of the value, and the unit tests pin that text. So the line names the state the model was in, and the tests say what that state reads as.
- The date message keeps its versions, one per day, as today.

A step recorded without a budget writes no line, the way an uncharged step writes no Spend line. Only tests record one.

## New Interfaces

In [5-design-interfaces.md](5-design-interfaces.md).

## Unit Tests

In [unit-tests/1-index.md](unit-tests/1-index.md).

## Out Of Scope

- A budget line in the eval report beyond what the transcript writes. results.json reads endings and calls, not prompt parts.
- Making the panel warning and the model's threshold differ. The assumption in [3-decisions.md](3-decisions.md) says when that would change.

## References

- [2-requirements.md](2-requirements.md), [3-decisions.md](3-decisions.md)
- src/engine/turn/spending/iteration-counter.ts:5-13 the constants, :58-62 justRanLow, :68-74 remaining and max
- src/engine/turn/conversation-turn-runner.ts:54 the ask, :91-97 spendOn
- src/engine/turn/model-service.ts:28-41 askModel, :58-69 requestForModel, :83-92 recordCall
- src/model/model-request.ts:13-26 the constructor
- src/model/prompt/index.ts:18-31 PromptFactory.build
- src/model/prompt/model-request-parts.ts:6-18
- src/session/transcript/transcript-repository.ts:46-55 recordCall
- src/session/transcript/models/transcript-record.ts:50-87 RecordedTurnStep
- src/session/transcript/transcript-turn-step.ts:58-71 the Request block
- src/engine/turn/turn-runner-factory.ts:122 and src/wiring/engine-factory.ts:137, where maxTurnSteps reaches the runner
- docs/developer/architecture/5-asking-the-model.md: its sequence and Message Order section gain the budget message in the build
