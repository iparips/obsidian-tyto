---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: The Shared Test Helpers

## Where They Go

Engine's builders leave src/testUtils/builders.ts for a folder of their own, src/testUtils/engine/. builders.ts is 251 lines, 208 by the report's count, before sub-spec 1's clone fix removes about 20; the engine builders are about 90 of what is left. The non-engine builders (aToolCall, aTextTurn, aClock, aSession, aTurnBudget, aDailyNoteSpan, stepTextOf) stay.

| File in src/testUtils/engine/     | Holds                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| engine-builders.ts                | anEngine, EnginePartsOptions, aTurnState                                             |
| harness-builder.ts                | aHarness, and noHarness and aSearchingHarness as sub-spec 1 left them, rebuilt on it |
| progress-publisher-builder.ts     | aProgressPublisher                                                                   |
| One fixture per split test family | Setup the halves of a split test file share; see 5-test-files.md                     |

Test: change. A constructor this design reshapes is then called from one builder rather than from 17 test files.

## anEngine

Today: one 38-line arrow with complexity 11 and CRAP 37, from eleven `??` defaults (T2 in the report).

New: the same signature, `anEngine(modelProvider, options)`, so its 20 callers change only their import. The body mirrors EngineFactory.build, one helper per part EngineFactory builds:

```text
anEngine(provider, options)
  progress = options.progress ?? new SilentTurnProgressPublisher()
  writer = aTargetNoteWriter(options)
  return new EditEngine(options.sessions, aTurnRunnerFactory(provider, options, writer, progress), progress)

aTargetNoteWriter(options)       vault with loaded notes, workspace, locator
aTurnRunnerFactory(...)          resolver, skills, harness, askers, ModelCaller, the 14 arguments
```

Test: change and find. A reshape of TurnRunnerFactory edits aTurnRunnerFactory as it edits EngineFactory.buildTurnFactory, and each default sits beside the one part it builds. Each helper stays under 20 lines and complexity 10.

EnginePartsOptions's `nowMsFn` now reaches ModelCaller rather than TurnRunnerFactory. The interface stays exported only if a test file imports it; sub-spec 1 drops the export otherwise.

## aHarness

Replaces the HarnessToolsService construction in 17 engine test files: the private `toolsOf`, `harnessOf` and `harnessClockedAt` helpers in 15, and an inline build in conversation-turn-runner-answer-correction and -budget. Each builds over a command runner, a catalogue and a SearchToolsService in about 25 lines.

```text
aHarness({ vault?, app?, searchEnabled?, skillsPathFn?, now?, targetNoteWriter?, allowList?,
           choiceOffered?, commandWaitMs?, dailyNoteFinder? })
  catalogue over the app's registry and the allow list
  runner over new OpenedNoteWait(app, commandWaitMs)
  new HarnessToolsService(runner, reader, catalogue, searchEnabled,
    new SearchToolsService(glob, grep, tags, skillsPathFn, nowFn), new DateToolService(nowFn, dailyNoteFinder), targetNoteWriter, choiceOffered)
```

Each option defaults to what most callers pass today: an empty FakeVault, `{} as App`, search on, skills off, the system clock, no writer, an empty allow list, choices offered, a 30 ms command wait (the four engine tests that run commands pass 30, and none relies on the 1500 ms default), and no DailyNoteFinder (only harness-tools-resolve-date passes one). A test states the one it varies, which is the code-unit-tests builder rule. The builder's options are a test builder's defaulted parameters, not a production options bag.

## aProgressPublisher

```text
aProgressPublisher(overrides: Partial<TurnProgressPublisher>)
  return Object.assign(new SilentTurnProgressPublisher(), overrides)
```

```text
an override for one event
  calls the override for that event
  ignores every other event
```

Replaces the 16 positional `new TurnProgressPublisher(...)` calls in ten engine test files; the nine engine test files and builders.ts calling `TurnProgressPublisher.silent()` take `new SilentTurnProgressPublisher()`. Each test keeps its own arrays and pushes into them from the override, so no assertion changes.
