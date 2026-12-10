---
created: 2026-12-10
updated: 2026-12-10
---

# Unit Tests: The Retarget Split

## EditEngine.followActiveNote

```text
if path is the session's note: return
bind the session to path
publish sessionRetargetedFn(path)
```

In src/engine/tests/edit-engine-harness.test.ts. Its recorder splits in two: sessionMoves and turnMoves, lists of string or null, since a turn move to a canvas publishes null.

```text
the user opens a different note
  binds the session to it
  publishes a session move to it
  publishes no turn move
the user opens the note already targeted
  publishes nothing
the user opens a note while a command is opening another (D4)
  publishes a session move to the user's note
  publishes a turn move only to the command's note
```

The last case replaces nothing: today's window made it untestable without ToolNoteOpening. executeCommandById calls followActiveNote with a third path, then finishes opening DAILY.

## ToolDispatcher.moveSessionTargetNoteTo

```text
target is path if markdown, else no note
bind the session to target
publish turnRetargetedFn(target)
resolve path
  resolved: retarget the turn to it
  not resolved: record that the turn cannot write to it
```

Through run_command, in edit-engine-harness.test.ts:

```text
a command opens a note and file-open fires before it returns
  publishes one session move and one turn move, both to the opened note
  (replaces "reports the move once when file-open fires before the command returns")
a command opens a note with no file-open
  publishes one turn move to it and no session move
commands in two successive steps open two notes
  publishes a turn move to each, in order
a command that opens a canvas (D9)
  unbinds the session
  publishes a turn move to no note
  refuses the next edit, as today
```

A batch of two commands is not a case: the second never runs, as "never runs the second command" in that file asserts.

Through open_note, in edit-engine-model-chosen.test.ts, whose engine already wires a choice service. The harness file's engine has none, so open_note is refused as unchosen there before any move.

```text
open_note on a note that already has an editor, the user having moved there mid-turn (D4)
  publishes a turn move to it
```

Only open_note reaches D4's second case. A command reopening the active note opens nothing: ObsidianCommandRunner.noteOpenedBy (Commands) returns openedNothing when the active path is unchanged, so moveSessionTargetNoteTo never runs.

## SessionProgress.publisher

In src/session/tests/session-progress.test.ts. The three retarget cases are rewritten; the rest pass unchanged.

```text
a session move
  publishes the path on retargets with movesTurn false
  publishes no progress line
a turn move
  publishes the path on retargets with movesTurn true
  publishes no progress line
```

The comment above today's second case, saying byUser is read by nothing, goes with it.

## useEngineEvents, through SessionPanel

In src/session/views/tests/SessionPanel.test.tsx. retargetTo and renderRetargeting take movesTurn in place of byUser, defaulting to true and false as they do today.

```text
a turn is running on a note
  a turn move relabels the running turn
  a session move leaves the running turn's label
    and the next turn opens on the moved-to note
a session move between turns
  renders no entry
a turn move between turns
  renders no entry
```

The running-turn session-move case is new: today only "leaves an earlier turn naming the note it wrote to" covers it, and only after a second utterance.

## PanelRecorder subscription

In src/testUtils/evals/run/tests/panel-recorder.test.ts.

```text
a turn move mid-turn
  relabels the open turn
a session move mid-turn
  leaves the open turn's label
```
