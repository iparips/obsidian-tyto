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

Scenario: mid-turn, the user clicks another note while a command the model ran opens a third. Every move sets where the next turn starts. Only the tool's move should relabel the running turn, which keeps writing to its own note.

- Into commands: the counter sits beside OpenedNoteWait, and EditEngine reads it across the existing engine-to-commands arrow. The panel behaves as today.
- Remove it: EditEngine publishes a session move on file-open, and ToolDispatcher always publishes a turn move. The next turn's note follows both, and only the turn move relabels the turn. The panel behaves as today, and nothing needs to tell the two moves apart.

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
- A tool opens the note the session is already on, after the user moved there mid-turn. Today nothing relabels the turn, though it now writes there. After: the turn is relabelled. Design found only open_note reaches this: a command reopening the active note reports that it opened nothing.

| Option              | Cost                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| Accept both changes | The panel's turn label matches where the turn writes, in two rare cases more |
| Keep today's        | EditEngine or ToolDispatcher keeps a check whose only job is the old result  |

Recommend accepting both, named in the PR as intended changes.

## Design

### Decisions

### D5: Where in engine do SessionRepository and the port go? [resolved 2026-12-10]

SessionRepository at the engine root, which holds what spans engine's folders; it is read from the root, note-binding and turn. The port, PartName and StepCharge go in a new folder, engine/transcript-writing, since engine/turn is already over the 10-file limit. Closed in design.

### D6: What is the port called, and does its shape change? [resolved 2026-12-10]

TranscriptWriter, with today's four methods, the defaulted parameters made required. Closed in design. The overview says the transcript splits by direction, and Writer names engine's half; Recorder is taken twice, by SessionRecorder (Session) and the recorder package. recordCallEnded keeps its three values: taking a ProviderCall would move its stream-timing readers into engine for no caller.

### D7: How do the two retarget events reach the panel? [resolved 2026-12-10]

sessionRetargetedFn and turnRetargetedFn on TurnProgressPublisher (Engine), on today's one channel with RetargetReport.byUser renamed movesTurn. Closed in design. Two channels would add a Listeners, two hook props and their wiring for no reader that needs them apart; keeping byUser would say the user moved on a tool's file-open.

### D8: Do the five engine tests reading the transcript get a fake or move? [resolved 2026-12-10]

A recording fake, FakeTranscriptWriter in src/testUtils/transcript-writing. Closed in design. Four of the five test engine behaviour, so session is the wrong home, and a fake wrapping TranscriptRepository would keep the dependency it exists to cut. The three reads that were the repository's arithmetic now assert the arguments it works from.

### D9: What does a command opening a non-markdown file do to the session? [resolved 2026-12-10]

The session moves to no note, as when the user opens one. The user: only markdown files are edited, never canvases, Bases files and such.

A markdown note resolves even with no editor open, and the turn writes it through the vault. Only a path that is not markdown, such as a canvas or a PDF, fails to resolve, and an edit there is refused under every option. Search returns markdown alone, so in practice only a command reaches this.

Scenario: mid-turn on Budget, the model runs a command that opens a canvas. The user reads the running turn's label, then starts the next turn.

- Name the canvas: the session stays bound to the canvas, and both labels name it.
- No note: the session unbinds, as SessionController (Wiring) does for a canvas the user opens. Both labels say no note, and the next turn starts unbound.
- Stay put: the session stays on Budget, and the turn keeps writing there.
- Today: the session binds to the canvas while both labels say no note.

| Option          | Cost                                                                                |
| --------------- | ----------------------------------------------------------------------------------- |
| Name the canvas | The session sits on a file no turn can edit                                         |
| No note         | ToolDispatcher binds no note for a non-markdown path: a third behaviour change      |
| Stay put        | Overrides the comment at tool-dispatcher.ts:338 on following the note that opened   |
