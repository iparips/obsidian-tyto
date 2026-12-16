# Test Coverage: Wiring

Every test file named is under src/wiring/tests.

## HarnessToolsFactory (Wiring, new)

### buildHarnessTools

```text
buildHarnessTools()
  [i] command runner, note reader, catalogue, date tools, writer over the scope
  [y] search tools read settings.skillsPath at search time
```

- harness-tools-factory.test.ts: leaves notes under the folder the settings name at search time out of the paths found by search
- engine-factory.test.ts: the three date tests run the rest

Gaps: none.

## EngineFactory (Wiring)

### build and buildTurnFactory

```text
build(provider, progress, askers, repositories)
  [i] TurnRunnerFactory from targetNote, harness tools, writer, skills
  [i] askers fall back to unasked and unanswered when absent
  [y] EditEngine over repositories.sessions
```

- engine-factory.test.ts: the pinned clock, the daily-note format, the system clock

Gaps: none new. The askers' fallbacks are reached by the same tests, which pass {}.

## SessionChannels (Wiring, new)

### buildEnginePanelProps

```text
buildEnginePanelProps(engine)
  [y] processUtterance, cancelTurn forward to the engine
  [y] six session channels subscribe their listenerFn
  [y] two askers subscribe their listenerFn
  [y] notifySucceeded shows a notice that reveals the leaf
  [y] notifyFailed shows the failure notice
```

- session-channels.test.ts: one test per line above, the askers through buildEngineAskers

Gaps: none.

## SessionStartingPoint (Wiring, new)

### fresh and restoredFrom

```text
fresh()
  [y] no entries
restoredFrom(stored)
  [y] no entries when the record holds none
  [y] entries plus a restored line, stamped when writtenAt is a number
  [y] unstamped when writtenAt is absent or not a number
  [i] repositories from the record's messages and counts
```

- session-starting-point.test.ts: the six moved tests
- session-panel-props-builder.test.ts: the transcript and record tests read the repositories

Gaps: none.

## SessionPanelPropsBuilder (Wiring)

### build

```text
build(host, start)
  [y] binds to the active note
  [y] transcribe sends the key the settings held at build
  [y] startNewSession calls host.startNewSessionFn
  [y] onObsidianBackgrounded hands its listenerFn to the host
  [y] record props write the record and build the transcript
```

- session-panel-props-builder.test.ts: 19 tests, three of them new

Gaps: none.

## SessionController (Wiring)

### constructor, hostFor and startNewSession

```text
constructor: leaf and store from scope.app and manifest.dir
  [y] the store reads at the manifest's folder
startNewSession(view)
  [y] discards the stored record
  [y] binds the view to fresh props
```

- session-controller.test.ts: every test builds through controllerOver; two new tests start a new session from a restored one

Gaps: none.
