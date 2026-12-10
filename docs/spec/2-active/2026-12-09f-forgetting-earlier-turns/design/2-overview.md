---
created: 2026-12-10
updated: 2026-12-10
---

# Overview

## Goal

Each request stops resending what earlier turns no longer need: refusals go once their turn ends, the turn before last is clipped, and older turns keep the user's words and the reply. SessionRepository holds the history as turns, each with its messages and ending, and session.json stays a flat list of messages that gains optional marks, so turns and endings survive a restore.

## Behaviour Change

| Concern                          | Today                                         | New                                                                                                                         |
| -------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| History in a request             | Every stored message, verbatim                | HistoryAbridger's projection: unmarked prefix whole, current and last turn whole, then clipped, then reduced                |
| Refused calls of a finished turn | Resent on every request                       | Dropped with their call                                                                                                     |
| session.json message             | role, content, toolCalls, toolCallId          | The same four, plus refused, startsTurn and turnEnding when set                                                             |
| A restored refusal               | Rebuilt as a plain tool result                | Rebuilt through toolCallRefusal                                                                                             |
| The user's utterance             | appendChatMessage(ChatMessage.user)           | SessionRepository.startTurn, which opens a turn                                                                             |
| How a turn ended, after restore  | Lost: only the unsaved transcript held it     | Held by SessionRepository, saved on the turn's utterance                                                                    |
| System prompt                    | Release 3 text and its sections               | One fixed statement of how earlier turns are abridged, after the dictation rules                                            |
| Transcript                       | Each step's slice of the stored history       | Also each turn's earlier turns as sent, once per turn                                                                       |
| Transcript step ranges           | request.chatHistory.length, the stored length | The stored length, read from SessionRepository, since the request now carries the projection                                |
| Turn number after a correction   | One higher: the correction counted as a turn  | Unchanged: SessionRepository counts turns, so the prompt's "This is turn N" and "turn N, edit M" stay with the user's turns |
| The running turn's state         | TurnRepository                                | CurrentTurnRepository, renamed only                                                                                         |
| Eval case                        | One when.utterance, checks on that turn       | when.utterances only, a list even of one; with several, checks under turn N                                                 |
| SESSION_SNAPSHOT_VERSION         | 4                                             | 4                                                                                                                           |

## One Ask, Before And After

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine Turn]
    participant Model as ModelService [Engine Turn]
    participant Session as SessionRepository [Session]
    participant Abridger as HistoryAbridger [Model History, new]
    participant Prompt as PromptFactory [Model Prompt]
    participant Transcript as TranscriptRepository [Session]
    participant Provider as ChatProvider [Model Providers]

    Runner->>Model: askModel(TurnBudget)
    alt "Today"
        Model->>Session: chatHistory
        Session-->>Model: every stored message
        Model->>Prompt: build(ModelRequest)
        Prompt-->>Model: ModelRequestParts
        Model->>Transcript: recordCall(parts, chatHistory.length, budget)
        Model->>Provider: complete(parts around the stored history)
    else "New"
        Model->>Session: sessionHistory
        Session-->>Model: SessionHistory [new]
        Model->>Abridger: abridge(SessionHistory)
        Note over Abridger: Levels each finished turn by how far back it is
        Abridger-->>Model: AbridgedHistory [new]
        Model->>Prompt: build(ModelRequest carrying the abridged messages)
        Prompt-->>Model: ModelRequestParts
        Model->>Transcript: recordCall(parts, stored length, budget, earlier turns if cut)
        Note over Model,Transcript: Step ranges still index the stored history
        Model->>Provider: complete(parts around the abridged history)
    end
    Provider-->>Model: Outcome of ChatTurn
    Model-->>Runner: Outcome of ChatTurn
    Runner->>Runner: recordEndingAndGetResult
    Note over Runner: New - also TurnEndingService.recordEnding, which sets the last turn's ending on SessionRepository
```

Arrows: uses-relationship (client to supplier).

## Out Of Scope

- Summarising earlier turns with a model call.
- Clipping within the current turn.
- Moving TurnEndingKind (Engine Turn Ending) below the model and engine packages. HistoryTurn and HistoryAbridger read it across the open model-engine cycle, beside NoteDetails (D10). 2026-12-10-closing-the-model-engine-cycle moves both.
- Splitting src/testUtils/evals/case and src/session/transcript, both already past the 10-file folder limit before this change. Each gains no file here except transcript, which gains one. The new src/model/history holds five, and its tests.
