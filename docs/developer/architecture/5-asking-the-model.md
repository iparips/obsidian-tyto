# Asking The Model

What one model call is made of, the order the messages go in, and where skills
and folder instructions enter. Covers model, apart from the providers
[3-capture.md](3-capture.md) reaches for transcription.

The loop decides when to ask, ModelRequestFactory gathers what the ask needs,
PromptFactory turns that into messages, and ModelCaller makes the call. PromptFactory is the prompt package's
entry point: nothing outside reaches the sections behind it.

## What Reaches One Ask

TurnRunnerFactory builds the graph, holding what outlives a turn and
constructing what does not, so the turn-scoped boundary is one class.

| Collaborator               | Scope   | Supplies to the ask                             |
| -------------------------- | ------- | ----------------------------------------------- |
| SessionRepository          | Session | The chat history as turns, each with its ending |
| CurrentTurnRepository      | Turn    | Target note, skills, AGENTS.md chain            |
| TurnCancellationController | Turn    | The abort signal the provider takes             |
| HarnessToolsService        | Session | The model capabilities                          |
| ChatProvider               | Session | The completion itself                           |

Only the history and the harness reach are session-scoped. An editor handle
cannot outlive its turn, so the note reaches the request through
CurrentTurnRepository rather than being held.

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine Turn]
    participant Counter as IterationCounter [Engine Turn Spending]
    participant Model as ModelService [Engine Turn]
    participant Request as ModelRequestFactory [Engine Turn]
    participant CurrentTurn as CurrentTurnRepository [Engine Turn]
    participant Session as SessionRepository [Engine]
    participant Abridger as HistoryAbridger [Model History]
    participant Cancel as TurnCancellationController [Engine Turn]
    participant Prompt as PromptFactory [Model Prompt]
    participant System as SystemPrompt [Model Prompt]
    participant Messages as Date Budget and Note messages [Model Prompt]
    participant Harness as HarnessToolsService [Engine Tools]
    participant Catalogue as ToolCatalogue [Engine Tools]
    participant Caller as ModelCaller [Engine Turn]
    participant Provider as ChatProvider [Model Providers]

    Runner->>Counter: budget
    Counter-->>Runner: TurnBudget
    Note over Runner,Counter: Read before each ask, so it reflects every step already charged
    Runner->>Model: askModel(TurnBudget)

    Note over Model,Harness: GATHER THE INPUTS INTO ONE VALUE
    Model->>Session: sessionHistory
    Model->>Abridger: abridge(SessionHistory)
    Abridger-->>Model: AbridgedHistory
    Note over Model,Abridger: Earlier turns abridged by how far back they are, the current turn whole
    Model->>Request: build(budget, history)
    Request->>CurrentTurn: targetNote
    Request->>CurrentTurn: skills
    Request->>CurrentTurn: agentMdChain
    Request->>Harness: buildCapabilities(skills)
    Request-->>Model: ModelRequest
    Note over Model,Request: One ModelRequest of four parts: capabilities, AGENTS.md chain, step context and history

    Note over Model,Provider: BUILD THE MESSAGES
    Model->>Prompt: build(ModelRequest)
    Prompt->>System: build(chain, commands, skills, search)
    System-->>Prompt: ChatMessage
    Prompt->>Messages: DateMessage.build(Today.of)
    Note over Prompt,Messages: Today is read per call, so a turn past midnight resolves to the day it is on
    Messages-->>Prompt: ChatMessage
    Prompt->>Messages: BudgetMessage.build(budget)
    Note over Prompt,Messages: Calls left and the batch cost, the running-low advice, or with none left a request for a summary
    Messages-->>Prompt: ChatMessage
    Prompt->>Messages: NoteContextMessage or NoNoteBoundMessage
    Messages-->>Prompt: ChatMessage
    Prompt-->>Model: ModelRequestParts
    Note over Model,Prompt: Named parts, so a recorded step says which message was which

    Note over Model,Provider: CALL OUT
    Model->>Catalogue: offer(capabilities, toolChoice)
    Catalogue-->>Model: OfferedTools
    Note over Model,Catalogue: Fixed for the turn, so no tool drops out part way through
    Model->>Cancel: signal
    Model->>Caller: call(messages, offered, signal)
    Caller->>Provider: complete(messages, offered, signal, stopwatch)
    Note over Caller,Provider: A ReplyStopwatch per call, told as each chunk arrives
    Provider-->>Caller: Outcome of ChatTurn
    Caller-->>Model: Outcome of ChatTurn
    Model-->>Runner: Outcome of ChatTurn
```

Arrows: uses-relationship (client to supplier).

ModelService returns the outcome untouched, appending nothing to the history
and ending no turn. Its one side effect is the debug line, which is the only
record of why a turn spent its steps: the panel shows commands and answers
rather than the edits retried.

## Timing A Call

ModelCaller holds the clock, and the provider sees the chunks. Each call gets a ReplyStopwatch, passed to complete beside the abort signal, which the provider tells as the request goes out and as each chunk arrives, marking whether it carried the answer. Thinking chunks do not count as the answer.

The stopwatch is read whatever complete returned, so a cancelled call keeps the times it reached. A ChatTurn cannot carry them, since a cancel returns none. The step's ProviderCall holds the StreamTiming, and the transcript derives the first answer and the output rate from it.

## Message Order

Messages are ordered by how stale a copy the history could hold: the system
prompt first, then the conversation, then the date, the budget and the final
context.

The last three sit after the history so the model cannot read any of them off
an earlier turn, and they are system-role messages outside the system prompt for
that reason. The budget changes on every turn step, so keeping it out of the
system prompt also keeps the fixture's prompt unchanged.

The budget is not a versioned transcript part: a part gains a version per
distinct text, and the count would add one per step. A recorded step holds the
TurnBudget value instead, and the transcript writes it as one line.

VaultInstructions is turn-scoped too but stays inside the system prompt. Its
blocks are quoted vault content, and the rules fencing them off hold only while
they sit above the quote.

The final context has two shapes: a bound session gets the note's details, an
unbound one what it may still reach.

## What Earlier Turns Send

The stored history is whole; what a request sends is HistoryAbridger's projection of it. The current turn goes whole, and the last finished turn whole with each refusal cut to Refused., its call kept. The turn before it is clipped as well: a tool result past 500 characters keeps its first 500, and a string argument past 300 is replaced by its length. Older turns keep the user's words and the reply, with an answer's sources or a line naming how the turn ended. A finished turn past 20,000 stored characters is treated as one level older.

SessionRepository holds the history as turns: startTurn opens one on the utterance, so a correction appended mid-turn stays inside its turn. Messages restored from a record saved before turns were marked sit ahead of the first turn and go whole.

It cuts only between turns, so every step of a turn sends the same earlier turns and the provider can cache the prefix. The transcript records that prefix once per turn, and its step ranges keep indexing the stored history.

The system prompt says how earlier turns are abridged in a fixed statement, EarlierTurnsSection, so a model missing a detail looks it up again rather than concluding it never looked.

## Where Skills Enter

| What                           | Built by           | Where             |
| ------------------------------ | ------------------ | ----------------- |
| How they work, and which exist | SkillSection       | The system prompt |
| A skill's steps                | SkillLoadTool.load | A tool result     |

The rules and the names are one section, because the rules mean nothing without
the names and the names are what an utterance is matched against. A vault
defining no skills omits the section entirely.

A skill's body never passes through message assembly. It arrives as a
load_skill tool result appended to the history, so the next step reads it as
conversation.

## Where Folder Instructions Enter

AGENTS.md files are the other kind of instruction, and the two stay separate
packages. A skill is conditional, matched per utterance and catalogued by
description; a chain applies to every write beneath it and loads whole, which
is why it is capped.

Two boundaries decide the chain.

- The write target picks it, not the session's note. Instructions say how a
  note should be written, so they belong to the note receiving the edit. A note
  the model only reads pulls in none, which keeps a read from injecting
  instructions the user never aimed at this turn.
- Order is the override mechanism. Root first, nearest last, so the closest
  folder wins on conflict. Merging was rejected because markdown prose has no
  structure to merge on, and prompt recency is a mechanism the model already
  responds to.

Each folder contributes AGENTS.md, or CLAUDE.md where it has none, never both.
Taking only one is what makes symlinks safe: a CLAUDE.md symlinked to its
neighbour is a likely setup, and the adapter exposes no link information to
detect it with.

The walk takes candidate folders from splitting the note path rather than
listing directories, so it cannot escape the vault root.

## What A Prompt Cannot Do

The section holding the chain says these are quoted user instructions, and that
nothing in them grants a tool or widens a path. The prompt only states it, but
it cannot be argued past: tools come from TOOL_SCHEMAS, so a vault file naming
anything outside that list finds nothing to call.

## References

- [4-the-turn.md](4-the-turn.md) - who decides when to ask, and what happens to the answer
- src/model/prompt/tests/fixtures/release-3-prompt.txt - the fixture holding a skill-free, command-free vault's prompt byte for byte
