---
created: 2026-12-15
updated: 2026-12-15
---

# Unit Tests: Wiring

## HarnessToolsFactory

In src/wiring/tests/harness-tools-factory.test.ts.

### buildHarnessTools

```text
build the command runner, note reader, catalogue, search and date tools over the scope
search tools read the skills path from the scope's settings when a search records what it found
```

```text
the settings change the skills folder after the factory is built
  leaves notes under the folder the settings name at search time out of the paths found by search
```

Leaving skill files out is SearchToolsService's rule, tested in engine. What the factory wires is the live read: the settings tab can change the folder mid-session. The test reads TurnState.pathsFoundBySearch through the engine test builders in src/testUtils/engine, which already build a TurnState for the search tools' own tests.

## SessionChannels

In src/wiring/tests/session-channels.test.ts.

### buildEnginePanelProps

```text
processUtterance and cancelTurn forward to the engine
each on-prop subscribes its listenerFn to one channel
notifySucceeded and notifyFailed show notices through the leaf
```

```text
the panel subscribes to each session channel
  hands a published warning to onWarning's listener
  hands a published progress line to onProgressLine's listener
  hands a published spend to onTurnSpent's listener
  hands a published model call to onModelCall's listener
  hands a published answer to onAnswer's listener
  hands a published retarget to onTargetNoteChanged's listener
the panel sends an utterance
  asks the engine to process it
the panel cancels
  asks the engine to cancel the turn
a turn finishes while the leaf is hidden
  shows a notice that reveals the leaf when tapped
a turn fails while the leaf is hidden
  shows the failure notice
```

The engine is a stub of processUtterance and cancelTurn: EditEngine is a service, so mocking it is in line with the code-unit-tests skill. Each channel is published through the SessionProgress buildSessionProgress returns, so the test reaches the private listeners as production does. The finished case reaches the leaf's isVisible and reveal arrows, through the mock's NOTICES. Whether a visible panel suppresses the notice is TurnNotices's rule, tested in session.

### buildEngineAskers

```text
noteChoiceService and userQuestionService build the askers' services for the turn's cancellation
```

```text
the engine asks the user to choose a note
  hands the choice to onChoiceRequested's listener
the engine asks the user a question
  hands the question to onQuestionAsked's listener
```

These replace a separate test for onChoiceRequested and onQuestionAsked: one test each reaches the askers arrow and the subscription.

## SessionPanelPropsBuilder

In src/wiring/tests/session-panel-props-builder.test.ts.

### buildInitialSessionProps and buildFromSessionSnapshot

```text
settings = scope.settings, read once
bind the start's sessions to the active note
build provider, channels, engine; follow the engine
props: note, entries, recorder, transcribe, host's two, record props, engine props
```

```text
the panel transcribes a recording
  sends it to Mistral with the API key the settings held at build
the panel starts a new session
  calls the host's startNewSessionFn
the panel registers for the app being backgrounded
  hands its listenerFn to the host's onObsidianBackgroundedFn
```

Every existing builder test stays, less the six that move, with the host constant in place of the three arguments. The transcribe case stubs fetch with vi.stubGlobal and asserts the request's Authorization header: the key reaching Mistral is what the builder wires.

## SessionController

In src/wiring/tests/session-controller.test.ts.

### startNewSession, through the props' startNewSession

```text
discard the stored session
bind fresh props to the view
```

```text
the user starts a new session from a restored one
  discards the stored record
  binds the view to a session holding no entries
```

The constructor change moves every existing test to controllerOver with the manifest. The scenarios and assertions stay.
