# Test Coverage: Closing The Package Cycles

Every new branch is covered directly, and every scenario in the unit-test plan has a test.

Legend: [y] covered directly, [n] not covered, [i] indirect or incidental.

```mermaid
flowchart LR
    Dispatcher["ToolDispatcher [Engine]<br/>Responsibility: moveSessionTargetNoteTo publishes a turn move"]
    Engine["EditEngine [Engine]<br/>Responsibility: followActiveNote publishes a session move"]
    Locator["WorkspaceNoteLocator [Engine]<br/>Responsibility: isMarkdown [new]"]
    Publisher["TurnProgressPublisher [Engine]<br/>Responsibility: sessionRetargetedFn and turnRetargetedFn [new]"]
    Progress["SessionProgress [Session]<br/>Responsibility: maps both moves onto RetargetReport"]
    Hook["useEngineEvents [Session]<br/>Responsibility: relabels the running turn on movesTurn"]
    Recorder["PanelRecorder [testUtils]<br/>Responsibility: relabels the open turn on movesTurn"]
    Repo["TranscriptRepository [Session]<br/>Responsibility: implements TranscriptWriter [new]"]

    Dispatcher --> Locator
    Dispatcher --> Publisher
    Engine --> Publisher
    Progress --> Publisher
    Hook --> Progress
    Recorder --> Publisher
```

Arrows: uses-relationship (client to supplier).

## EditEngine (Engine)

### followActiveNote

```text
followActiveNote(path)
  [y] path is the session's note: return
  [y] bind the session to path
  [y] publish sessionRetargetedFn(path)
```

- edit-engine-harness: publishes a session move and no turn move when the user opens a different note; publishes nothing when the user opens the note already targeted; the D4 mid-command case.

Gaps: none.

## ToolDispatcher (Engine)

### moveSessionTargetNoteTo

```text
moveSessionTargetNoteTo(path)
  [y] target is path if markdown, else null
  [y] bind the session to target
  [y] publish turnRetargetedFn(target)
  [y] not resolved: record that the turn cannot write to path
  [y] resolved: retarget the turn
```

- edit-engine-harness: file-open before return, no file-open, two successive steps, the canvas case, and the existing refusal after an unresolvable open.
- edit-engine-model-chosen: open_note on a note the user already moved to mid-turn (D4).

Gaps: none.

## WorkspaceNoteLocator (Engine)

### isMarkdown

```text
isMarkdown(path)
  [i] path ends with .md
```

- workspace-note-locator.test.ts through locate, and the canvas case through ToolDispatcher.

Gaps: no direct test; both outcomes are reached through its two callers.

## SessionProgress (Session)

### publisher

```text
sessionRetargetedFn(path)
  [y] publish { path, movesTurn: false } on retargets
turnRetargetedFn(path)
  [y] publish { path, movesTurn: true } on retargets
```

- session-progress.test.ts: each move publishes its report, and neither publishes a step.

Gaps: none.

## useEngineEvents (Session)

### onTargetNoteChanged subscription

```text
  [y] not movesTurn: return
  [y] movesTurn: dispatch targetMoved
```

- SessionPanel.test.tsx: a turn move relabels the running turn; a session move keeps its label; the next turn opens on the moved-to note; no entry for either move between turns.

Gaps: none.

## PanelRecorder (testUtils)

### subscribeAsThePanelDoes

```text
  [y] movesTurn: dispatch targetMoved
  [y] not movesTurn: leave the open turn
```

- panel-recorder.test.ts: one test per move.

Gaps: none.

## TranscriptRepository (Session)

### implements TranscriptWriter

```text
  [y] recordCall, recordCallEnded, recordCharge, recordEnding, unchanged
```

- transcript-repository.test.ts, unchanged. Five engine tests read FakeTranscriptWriter (testUtils, new) instead.

Gaps: none.
