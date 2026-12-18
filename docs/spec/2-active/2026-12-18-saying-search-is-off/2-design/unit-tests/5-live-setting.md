---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: Reading Search Live

## HarnessToolsFactory (Wiring)

### buildHarnessTools

Tests in src/wiring/tests/harness-tools-factory.test.ts, beside the existing "when the settings change the skills folder after the factory is built" case. They hold the settings in a variable the PluginScope (Wiring) reads, and change it after the tools are built.

```text
HarnessToolsService(..., () => scope.settings.searchEnabled, ...)
```

```text
the settings turn search on after the tools are built
  builds capabilities with search on
  runs a glob_notes call rather than refusing it
the settings turn search off after the tools are built
  builds capabilities with search off
  refuses a glob_notes call, saying search is turned off
```

## HarnessToolsService (Engine)

The cases under HarnessToolsFactory.buildHarnessTools cover all three methods through the service the factory builds. The tool tests under src/engine/tools/tests keep passing a boolean to aHarness and need no change.

### hasSearchEnabled

```text
return searchEnabledFn()
```

### buildCapabilities

```text
ModelCapabilities(catalogue.resolve(), hasSearchEnabled(), skills)
```

### execute

```text
search tools refused when not hasSearchEnabled(), as today
```

## EngineFactory (Wiring)

### buildTurnFactory

Tests in src/wiring/tests/engine-factory.test.ts, beside "reads the daily-notes format and finds the day note for resolve_date". Settings start with search off, turn on after EngineFactory.build, then one turn runs.

```text
TurnOpener(..., () => harnessToolsService.hasSearchEnabled())
```

```text
search turned on after the engine is built
  resolve_date's result names the day's daily note, so TurnOpener read the format live
```

## TurnOpener (Engine)

### open

Tests in src/engine/turn/tests/turn-opener.test.ts, whose anOpener passes `() => searchEnabled`.

```text
readDailyNoteFormat: null when no reader or not searchEnabledFn(), else reader.read()
```

```text
when search is turned on between two turns of one opener
  reads no daily-note format for the first turn
  opens the second turn with the format the reader returned
```

The existing "when search is off" and "when search is on with a reader" cases keep their assertions.
