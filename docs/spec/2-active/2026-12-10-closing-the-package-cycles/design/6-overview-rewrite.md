---
created: 2026-12-10
updated: 2026-12-10
---

# The Architecture Docs Rewrite

The replacement text for each architecture doc the change makes stale. The architecture docs hard-wrap at 80 columns, so the text below does too.

## 1-overview.md: The Packages Table

Only the Depends On column changes. Several rows are stale today beyond the cycles, and a column half right is no use to the reader who trusts it. The column below is what the script in [../7-tasks.md](../7-tasks.md) prints once the code commits land; the builder runs it and writes what it prints, except that wiring keeps "every package" and testUtils keeps "any".

| Package  | Depends on                                        |
| -------- | ------------------------------------------------- |
| shared   | nothing                                           |
| recorder | shared                                            |
| model    | agents, commands, shared, skills                  |
| skills   | nothing                                           |
| agents   | nothing                                           |
| search   | shared                                            |
| commands | shared                                            |
| engine   | agents, commands, model, search, shared, skills   |
| session  | agents, engine, model, recorder, settings, shared |
| settings | commands                                          |
| wiring   | every package                                     |

## 1-overview.md: The Flowchart

Two node responsibilities change, since the session's state moves to engine: session "owns the sidebar and the transcript", engine "owns the agent loop, note edits and the session's state". The other node lines stay. The edge lines become these, with wiring's edges kept to today's five so the chart stays readable.

```mermaid
flowchart LR
    Wiring["wiring [Wiring]"]
    Session["session [Session]"]
    Engine["engine [Engine]"]
    Recorder["recorder [Recorder]"]
    Model["model [Model]"]
    Skills["skills [Skills]"]
    Agents["agents [Agents]"]
    Search["search [Search]"]
    Commands["commands [Commands]"]
    Settings["settings [Settings]"]
    Shared["shared [Shared]"]

    Wiring --> Session
    Wiring --> Engine
    Wiring --> Recorder
    Wiring --> Model
    Wiring --> Settings
    Session --> Recorder
    Session --> Engine
    Session --> Model
    Session --> Agents
    Session --> Settings
    Session --> Shared
    Engine --> Model
    Engine --> Skills
    Engine --> Agents
    Engine --> Search
    Engine --> Commands
    Engine --> Shared
    Model --> Skills
    Model --> Agents
    Model --> Commands
    Model --> Shared
    Recorder --> Shared
    Search --> Shared
    Commands --> Shared
    Settings --> Commands
```

Arrows: uses-relationship (client to supplier).

## 1-overview.md: The Dependency Rule

The section becomes the following. Its first paragraph changes because skills and agents depend on nothing, and settings on commands rather than shared.

```markdown
Dependencies point one way: session to engine, engine to model and the vault
readers, and each down towards shared. Wiring is the exception by design, since
construction knowledge has to reach every package.

A package needing a type from one above it means the type belongs lower down,
not that the arrow should reverse. No cycle is open. The two there were closed
that way, in 2026-12-10-closing-the-package-cycles.

- Model and engine. Model read NoteDetails and TurnEndingKind out of engine.
  Both moved into model, which engine already used.
- Engine and session. Engine named SessionRepository and TranscriptRepository.
  SessionRepository moved into engine, and the transcript split by direction:
  engine declares TranscriptWriter, which session's TranscriptRepository
  implements.
```

## 4-the-turn.md: Engine's Folders

The turn/ending row loses the kind, and a row is added after waiting:

```markdown
| turn/ending        | How a turn ends: its step outcomes and its outcomes            |
| transcript-writing | TranscriptWriter, the port the turn writes the transcript by   |
```

After "The root holds only what spans the folders.", one sentence: "SessionRepository is one of those: the target note and the chat history, kept for the session."

## Single-Label Corrections

Each names a class at its old package and is corrected in the commit that moves the class.

- 2-vocabulary.md:109 - TurnEndingKind [Engine Turn Ending] becomes [Model History].
- 5-asking-the-model.md:34 - SessionRepository [Session] becomes [Engine].
- 6-reaching-a-note.md:18 - the same.
- 7-the-panel.md:16 - the same.
