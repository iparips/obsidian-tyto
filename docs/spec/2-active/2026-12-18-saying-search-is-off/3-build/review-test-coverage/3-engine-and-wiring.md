---
created: 2026-12-18
updated: 2026-12-18
---

# Test Coverage: The Engine And Its Wiring

## ToolCatalogue (Engine)

### buildSchemas and describeForSearch

```text
offered schemas
  [y] ask_user and search off: ASK_USER_WITHOUT_SEARCH_SCHEMA
  [y] ask_user and search on: unchanged
  [i] any other schema: unchanged
then the skills map, as before
```

- tool-catalogue.test.ts, when searching is off, with commands allowed: the description names neither search nor choose_note, and the parameters are ASK_USER_SCHEMA's
- tool-catalogue.test.ts, when searching is off, with no commands: no ask_user
- tool-catalogue.test.ts, when searching is on: today's description
- [i] every existing catalogue test passes the other schemas through describeForSearch

Gaps: none.

## HarnessToolsService (Engine)

### hasSearchEnabled, buildCapabilities and execute

```text
[y] hasSearchEnabled: searchEnabledFn()
[y] buildCapabilities: ModelCapabilities(..., hasSearchEnabled(), skills)
[y] execute: search tools refused when not hasSearchEnabled()
```

- harness-tools-factory.test.ts: with search turned on after the tools are built, capabilities say on and glob_notes runs; turned off, capabilities say off and glob_notes is refused
- [i] the tool tests under src/engine/tools/tests pass a constant read through aHarness

Gaps: none.

## TurnOpener (Engine)

### readDailyNoteFormat

```text
[y] no reader or not searchEnabledFn(): null
[y] else: reader.read()
```

- turn-opener.test.ts, when search is turned on between two turns of one opener: no format for the first turn, the reader's format for the second
- turn-opener.test.ts: the existing search-off and search-on cases, now through a read

Gaps: none.

## HarnessToolsFactory (Wiring)

### buildHarnessTools

```text
[y] HarnessToolsService(..., () => scope.settings.searchEnabled, ...)
```

- harness-tools-factory.test.ts: the four cases under HarnessToolsService above, through the settings the scope reads

Gaps: none.

## EngineFactory (Wiring)

### buildTurnFactory

```text
[y] TurnOpener(..., () => harnessToolsService.hasSearchEnabled())
```

- engine-factory.test.ts, when search is turned on after the engine is built: resolve_date's result names the day's daily note

Gaps: none.
