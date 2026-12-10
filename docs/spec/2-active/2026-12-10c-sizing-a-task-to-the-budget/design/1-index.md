---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Design

The budget message asks the model to size the task, to ask before one that is far too big, and to name Turn step budget and a number when it suggests raising it. A turn that spends its budget gets one more request with tools off, and the model's reply ends the turn above a shortened harness line.

- [2-prompt-text.md](2-prompt-text.md) - the budget message in full for its three states, and what keeps a cheap model quiet on a turn that fits
- [3-exhaustion-step.md](3-exhaustion-step.md) - the tools-off request after the loop: the ending it builds, its failure and cancel, and what the panel, transcript and history show
- [4-interfaces.md](4-interfaces.md) - every signature the change adds or changes, in build order
- [5-eval-and-docs.md](5-eval-and-docs.md) - the new eval case, the field it needs, and the replacement text for each stale doc
- [../unit-tests/1-index.md](../unit-tests/1-index.md) - the unit-test plan, method by method
- [../7-tasks.md](../7-tasks.md) - build order, out of scope and references

## Behaviour Change

| Concern                     | Today                                                     | New                                                                                        |
| --------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Budget advice, room left    | Search what fits, answer, say what was not searched       | Size the task, stay quiet if it fits, ask before starting one far too big, advice per kind |
| Budget advice, running low  | Stop searching, answer now                                | A question answers now; changes carry on until the calls run out                           |
| Budget message at 0 left    | Never sent: the loop stops first                          | Sent once, on the summary request, asking for a report and a number                        |
| Request after the loop      | None                                                      | One, tools listed with tool_choice none, outside the budget                                |
| Exhausted ending, panel     | One error entry: ran out, see the steps list, try smaller | An assistant entry with the summary, then an error entry: ran out after N                  |
| Exhausted ending, history   | Stores no reply; from three turns back a fixed line       | Stores the summary, kept at every level of abridging                                       |
| Summary request fails       | Not applicable                                            | Error entry alone, the steps-list pointer kept                                             |
| Cancel at or during summary | Not applicable                                            | Ends Cancelled, as any cancel between or during steps                                      |
| Transcript                  | Last step is the last tool step, Outcome exhausted        | One more step: budget 0 with tools off, the summary as text, Outcome exhausted             |
| ChatProvider.complete       | Always tool_choice auto                                   | Takes a tool choice, auto unless told none                                                 |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Queue as UtteranceQueue [Engine]
    participant Runner as ConversationTurnRunner [Engine Turn]
    participant Model as ModelService [Engine Turn]
    participant Provider as MistralProvider [Model Providers]
    participant Ending as TurnEndingService [Engine]
    participant Panel as SessionPanel [Session Views]

    Queue->>Runner: run
    Note over Runner: The loop spends the budget as today

    alt "Today"
        Runner-->>Queue: TurnResult exhausted with the long harness line
        Queue-->>Panel: one error entry
    else "New"
        Note over Runner: Checked after the loop so the request sits outside the budget
        alt "Cancelled before the request"
            Runner->>Ending: endTurnAsCancelled
        else "Not cancelled"
            Runner->>Model: askModelWithToolsOff [new]
            Note over Model: Budget message with 0 left asks for the summary
            Model->>Provider: complete with tool choice none
            Provider-->>Model: Outcome of ChatTurn
            Runner->>Ending: endTurnAsExhausted [new]
            alt "Text reply"
                Note over Ending: Appends the summary to the history
                Ending-->>Runner: EndedTurn exhausted with closingSummary
            else "Failed, empty or tool calls"
                Ending-->>Runner: EndedTurn exhausted with the steps-list line
            else "Cancelled mid-flight"
                Ending-->>Runner: EndedTurn cancelled
            end
        end
        Runner-->>Queue: TurnResult
        Queue-->>Panel: turnExhausted [new]
        Note over Panel: Assistant entry when a summary came, then the error entry
    end
```

Arrows: uses-relationship (client to supplier).

Decisions D6 to D10 in [../decisions/3-design.md](../decisions/3-design.md) record the choices this design made.
