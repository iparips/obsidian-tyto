---
created: 2026-12-10
updated: 2026-12-10
---

# The Retarget Split

retargetedFn (Engine) carried two facts on one event, and ToolNoteOpening (Session) existed to tell them apart. Each fact now has its own event, published by the class that knows it.

- A session move: the session's note changed, so the next turn starts there. EditEngine (Engine) publishes it on every file-open that changes the note, whoever caused it.
- A turn move: a tool moved the running turn's target, so the turn now writes there. ToolDispatcher (Engine) publishes it on every tool move, resolved or not.

"The header" in the requirements is the note the next turn starts on, which useTargetNote (Session Views) holds. The panel renders no header naming it: SessionPanel.test.tsx asserts there is none. That note shows as the next turn's "Edit target" label.

## Behaviour Sequence

A command the model ran opens a note, and Obsidian fires file-open while the command runs.

```mermaid
sequenceDiagram
    participant Dispatcher as ToolDispatcher [Engine]
    participant Runner as ObsidianCommandRunner [Commands]
    participant Wait as OpenedNoteWait [Commands]
    participant Workspace as Workspace [Obsidian]
    participant Controller as SessionController [Wiring]
    participant Engine as EditEngine [Engine]
    participant Sessions as SessionRepository [Engine]
    participant Publisher as TurnProgressPublisher [Engine]
    participant Progress as SessionProgress [Session]

    Dispatcher->>Runner: execute
    alt "Today"
        Runner->>Wait: forOpen
        Note over Wait: ToolNoteOpening window opens
        Wait->>Workspace: executeCommandById
        Workspace->>Controller: file-open
        Controller->>Engine: followActiveNote
        Engine->>Sessions: bindTo
        Note over Engine: reads ToolNoteOpening, finds it open
        Engine->>Publisher: retargetedFn with byUser false
        Note over Wait: window settles once the editor is up
        Dispatcher->>Sessions: bindTo
        Note over Dispatcher: already bound, so publishes nothing
    else "New"
        Runner->>Wait: forOpen
        Wait->>Workspace: executeCommandById
        Workspace->>Controller: file-open
        Controller->>Engine: followActiveNote
        Engine->>Sessions: bindTo
        Engine->>Publisher: sessionRetargetedFn [new]
        Publisher->>Progress: retargets with movesTurn false
        Dispatcher->>Sessions: bindTo
        Dispatcher->>Publisher: turnRetargetedFn [new]
        Publisher->>Progress: retargets with movesTurn true
        Note over Dispatcher: then resolves the path, as today
    end
```

Arrows: uses-relationship (client to supplier).

When no file-open fires, the New branch loses its first five arrows and the turn move alone carries the note to both readers.

## Where Each Event Is Published

EditEngine.followActiveNote keeps its early return when the path is already the session's note. It binds, then publishes sessionRetargetedFn(path). It no longer reads anything to decide who moved.

ToolDispatcher.moveSessionTargetNoteTo binds, then publishes turnRetargetedFn before resolving. It drops the alreadyBound read and its comment, since a session move and a turn move are now different facts. The resolve, retargetTo and cannotWriteTo branches are unchanged, and still take the path the tool opened.

A path that is not markdown binds and publishes no note rather than the path (D9), the way SessionController treats a file the user opens. The test is WorkspaceNoteLocator.isMarkdown (Engine Note-Binding, new), the check locate already makes, so the rule has one home in engine. The turn still records that it cannot write to the path, so its next edit is refused as today.

Publishing before the resolve puts the turn move ahead of nothing visible. ToolDispatcher publishes the "Opened" and "Ran command" progress lines before it calls moveSessionTargetNoteTo, so the relabel now lands after them rather than before. EntryProgress (Session Views) compares each line's note against the turn's target at render, so the order changes nothing on screen.

## How The Panel Reads Them

One channel, SessionListeners.retargets (Session), as today. RetargetReport (Session) swaps byUser for movesTurn, which says whether the running turn's target moved. SessionProgress (Session) maps the two events onto it.

| Event               | Published as                 | useTargetNote: next turn | useEngineEvents and PanelRecorder: running turn |
| ------------------- | ---------------------------- | ------------------------ | ----------------------------------------------- |
| sessionRetargetedFn | path, movesTurn false        | Follows                  | Ignores                                         |
| turnRetargetedFn    | path, movesTurn true         | Follows                  | Dispatches targetMoved                          |

useTargetNote needs no change: it already ignores the flag. useEngineEvents changes `if (report.byUser) return` to `if (!report.movesTurn) return`, and PanelRecorder (testUtils Evals) changes `if (!report.byUser)` to `if (report.movesTurn)`: the same test inverted in each. Two channels were the alternative; D7 records why one stays.

## What Goes

- ToolNoteOpening and its file, src/session/tool-note-opening.ts.
- OpenedNoteWait (Commands) loses its third constructor parameter, and forOpen its openUntilSettled and settle calls. Its timeout and editor wait are unchanged.
- EditEngine loses its fourth constructor parameter.
- EngineFactory (Wiring) stops building the shared window, and buildHarnessTools and buildTurnFactory lose their parameter.
- EnginePartsOptions (testUtils) loses toolNoteOpening.
