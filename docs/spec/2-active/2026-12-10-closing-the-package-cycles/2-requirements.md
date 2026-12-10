---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Requirements

## Motivation

Dependencies point one way: session uses engine, engine uses model and commands. The architecture overview records two cycles that break this rule. This spec closes both, with no behaviour change, so that 2026-12-10b-package-index-files can add an index to each package without one index loading another mid-cycle.

### The model-engine cycle

Model should import nothing from engine. It reads NoteDetails (Engine) in two files.

2026-12-09f-forgetting-earlier-turns widened it. Its history code in src/model/history reads TurnEndingKind (Engine Turn Ending), a choice taken there so that spec changes no package boundary (its D10).

### The engine-session cycle

Engine should import nothing from session. 8 engine files depend on session:

- SessionRepository (Session), the state one session carries across turns: target note and chat history
- TranscriptRepository (Session Transcript), which engine writes to through four methods: recordCall, recordCallEnded, recordCharge and recordEnding
- StepCharge (Session Transcript), which engine hands to recordCharge, and PartName (Session Transcript), the key type of the map engine passes to recordCall without naming it. recordCallEnded builds ProviderCall (Session Transcript) itself, so only engine's tests read it.
- ToolNoteOpening (Session), the window during which a tool is opening a note

The cycle reaches through commands too. src/commands/opened-note-wait.ts reads ToolNoteOpening from session, and engine uses commands.

### How ToolNoteOpening is used today

Every move of the session's note moves where the next turn starts, which the panel shows as that turn's target. The panel has no header naming the note. A tool's move also relabels the running turn, which now writes to that note. A user's move mid-turn does not, since the turn carries on in the note it began on. Obsidian fires the same file-open event for both, and ToolNoteOpening is how EditEngine tells them apart.

A tool opens notes through OpenedNoteWait (Commands), which holds the window open from before the command runs until the note's editor is up. Recording the path on the event itself would be too late: the session's file-open handler was registered at load, so Obsidian calls it first.

```mermaid
sequenceDiagram
    participant Caller as ObsidianCommandRunner [Commands]
    participant Wait as OpenedNoteWait [Commands]
    participant Opening as ToolNoteOpening [Session]
    participant Workspace as Workspace [Obsidian]
    participant Controller as SessionController [Wiring]
    participant Engine as EditEngine [Engine]
    participant Sessions as SessionRepository [Session]
    participant Publisher as TurnProgressPublisher [Engine]

    Caller->>Wait: forOpen
    Wait->>Opening: openUntilSettled
    Wait->>Caller: run
    Caller->>Workspace: executeCommandById
    Note over Workspace: fires file-open, handlers in registration order
    Workspace->>Controller: retargetActiveEngine
    Controller->>Engine: followActiveNote
    Engine->>Sessions: bindTo
    Engine->>Opening: isOpening
    Opening-->>Engine: true
    Engine->>Publisher: retargetedFn with byUser false
    Workspace->>Wait: awaitEditor
    Wait->>Opening: settle
    Wait-->>Caller: opened path
```

Arrows: uses-relationship (client to supplier).

NoteOpener (Engine) calls forOpen the same way when the model opens a note by path, but returns early, firing no file-open, when the note already has an editor. When the user opens a note, no window is open, so the report carries byUser true and only the next turn's note moves.

ToolDispatcher (Engine) also publishes retargetedFn with byUser false after a tool move, unless EditEngine already bound that note or the note does not resolve, which only a non-markdown file fails to do. In the second case only EditEngine's publish relabels the turn. That shared event is why EditEngine needs to tell the two moves apart. Session never touches ToolNoteOpening, and D2 removes it.

## Prerequisites

- 2026-12-09f-forgetting-earlier-turns, in docs/spec/3-archived. It adds the TurnEndingKind reads this spec moves. Verified on main 2026-12-10: src/model/history exists and imports TurnEndingKind from engine, and the spec was archived in 2bffde0.

## In Scope

### Model and engine

- Move NoteDetails and TurnEndingKind to a home both model and engine may import (D1).
- Afterwards, nothing under src/model imports from src/engine, tests included. One model test reads TOOL_SCHEMAS (Engine) today, src/model/providers/tests/mistral-provider.test.ts, and stops doing so; the design says how.

### Engine and session

- Move SessionRepository into engine (D3).
- Remove ToolNoteOpening (D2). retargetedFn (Engine) splits into a session move, which EditEngine publishes on every file-open, and a turn move, which ToolDispatcher publishes on every tool move, whether or not the note resolves. The next turn's note follows both, since a tool move may fire no file-open. The running turn's label follows only the turn move.
- Engine declares the port it writes the transcript through, and TranscriptRepository implements it. The port carries the four methods engine calls today, and the values it takes move with it. The overview already settles this split.
- Afterwards, nothing under src/engine or src/commands imports from src/session, tests included. Five engine tests read the transcript back through TranscriptRepository today, and the design gives them a recording fake of the port or another home.

### Both

- Update every importer, including wiring, testUtils and the eval harness.
- Rewrite the overview where it carries the cycles: The Dependency Rule, the Packages table and the dependency flowchart. No cycle remains open.
- No behaviour change, apart from the two edge cases D4 names and the non-markdown case D9 settles. The release 3 fixture test passes unchanged. Tests change only in imports, the port's names, the retarget split, and the transcript reads above.

## Out Of Scope

- The package index files, which are 2026-12-10b-package-index-files.
- Settling whether testUtils is exempt from the construction rule, which the overview leaves open.
- Moving TOOL_SCHEMAS out of engine, beyond the one model test that reads it.

## Open Decisions

See [3-decisions.md](3-decisions.md).

## References

### Task

- src/session/session-repository.ts - open first: the largest move, and what it depends on
- src/session/transcript/transcript-repository.ts - the four methods engine calls, which become the port
- src/engine/note-editing/note-details.ts and src/engine/turn/ending/turn-ending-kind.ts - the two values model reads
- src/session/tool-note-opening.ts and src/commands/opened-note-wait.ts - the commands leg of the cycle
- src/model/providers/tests/mistral-provider.test.ts - the one model test reading engine

### Project

- [../../3-archived/2026-12-09f-forgetting-earlier-turns/3-decisions.md](../../3-archived/2026-12-09f-forgetting-earlier-turns/3-decisions.md) - D10, which deferred the TurnEndingKind move to here
- [../2026-12-10b-package-index-files/2-requirements.md](../../3-archived/2026-12-10b-package-index-files/2-requirements.md) - the spec waiting on this one, and why a cycle blocks it

### Architecture

- [docs/developer/architecture/1-overview.md](../../../developer/architecture/1-overview.md) - The Dependency Rule and Three Kinds Of Package: where a value read by two packages may live
