---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Decisions

## Requirements

### Decisions

### D1: Where do NoteDetails and TurnEndingKind move to? [resolved 2026-12-10]

Into model, as recommended: NoteDetails beside the prompt that reads it, TurnEndingKind into src/model/history. The user.

Two values live in engine but are read by model, which sits below engine. NoteDetails is the note as one model call sees it; TurnEndingKind names how a turn ended. They have to move somewhere both packages may import.

Scenario: a contributor adding a prompt section needs the note's details, and opens the package that holds them.

- Into model: they import NoteDetails from model, the package that builds the prompt from it. Engine already depends on model, so engine imports it from there too.
- Into a new value package below both: they import it from a package of values with no behaviour, which model and engine each depend on.
- Into shared: they import it beside Outcome, from the package everything already depends on.

| Option              | Cost                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Into model          | No new package; TurnEndingKind, engine's own decision vocabulary, is then owned by model |
| A new value package | One more package and folder for two small values                                         |
| Into shared         | shared stops meaning "Outcome, the result type every package returns"                    |

Blocks the build: every importer's path depends on it.

Recommend moving both into model: NoteDetails beside the prompt that reads it, TurnEndingKind into src/model/history beside the history that records it. It closes the cycle by using the arrow that already exists.

### D2: Where does ToolNoteOpening move to, or does it go? [resolved 2026-12-10]

Remove it, as recommended. The user. retargetedFn splits into a session move, published by EditEngine, and a turn move, published by ToolDispatcher on every tool move.

ToolNoteOpening (Session) is a counter, open while a tool is opening a note. OpenedNoteWait (Commands) opens it, and EditEngine (Engine) reads it to tell a tool's move from the user's. Session never touches it, but engine and commands both sit below session, so it has to leave.

It exists because one event, retargetedFn, carries both moves. EditEngine publishes it on every file-open. ToolDispatcher (Engine) publishes it after a tool's move, unless EditEngine already did or the note does not resolve. ToolDispatcher already knows about every tool move, through both tools that open a note.

Scenario: mid-turn, the user clicks another note while a command the model ran opens a third. Every move updates the panel header, where the next turn starts. Only the tool's move should relabel the running turn, which keeps writing to its own note.

- Into commands: the counter sits beside OpenedNoteWait, and EditEngine reads it across the existing engine-to-commands arrow. The panel behaves as today.
- Remove it: EditEngine publishes a session move on file-open, and ToolDispatcher always publishes a turn move. The header follows both, and only the turn move relabels the turn. The panel behaves as today, and nothing needs to tell the two moves apart.

| Option        | Cost                                                                   |
| ------------- | ---------------------------------------------------------------------- |
| Into commands | A counter shared by two packages, kept to compute one boolean          |
| Remove it     | TurnProgressPublisher splits one event into two, and the panel rewires |

ToolNoteOpening cannot go into engine: commands would then read engine, opening a new cycle.

Blocks the build: the move or the removal touches different files.

Recommend removing it. It duplicates a fact ToolDispatcher already has, and its timing window rests on Obsidian calling handlers in registration order.

### D3: Where does SessionRepository move to? [resolved 2026-12-10]

Into engine. The user. SessionRepository holds what a session carries across turns, the target note and the chat history, and engine already holds session-scoped state such as PathsReturnedByVaultRepository (Engine).

### D4: Do the two retarget edge cases change, or keep today's behaviour? [resolved 2026-12-10]

Accept both changes, named in the PR as intended. The user: the change makes things simpler for little cost.

Removing ToolNoteOpening changes what the panel shows in two rare cases. Both look like fixes, but the spec otherwise promises no behaviour change.

- The user clicks a note while a tool is opening one. Today the click reads as the tool's move and relabels the running turn, though the turn does not write there. After: the turn keeps its label.
- A tool opens the note the session is already on, after the user moved there mid-turn. Today nothing relabels the turn, though it now writes there. After: the turn is relabelled.

| Option              | Cost                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| Accept both changes | The panel's turn label matches where the turn writes, in two rare cases more |
| Keep today's        | EditEngine or ToolDispatcher keeps a check whose only job is the old result  |

Recommend accepting both, named in the PR as intended changes.
