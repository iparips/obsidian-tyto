---
created: 2026-12-05
updated: 2026-12-05
---

# Design: Pinning Today's Date

## Goal

Let a case pin today's date for both the prompt's date message and resolve_date (FR6). This is the one production change the suite needs; everything else lives in src/testUtils and at the repo root.

## Behaviour Change

| Concern               | Today                                      | New                                                      |
| --------------------- | ------------------------------------------ | -------------------------------------------------------- |
| Prompt date source    | Today.of() at src/model/prompt/index.ts:29 | ModelRequest.today, read from DateToolService's clock    |
| resolve_date source   | DateToolService's nowFn, default clock     | Unchanged                                                |
| Who can set the clock | Nobody: EngineFactory builds it bare       | EngineFactory's optional nowFn, defaulting to the system |
| Plugin behaviour      | System clock, read per model call          | Identical: the default clock, still read per model call  |

## The Seam

One clock, which DateToolService (Engine) already takes as nowFn. The change makes EngineFactory (Wiring) able to pass it, and makes the prompt read the same one rather than the system's. The two date sources therefore cannot disagree, in the suite or in the plugin.

The path: EngineFactory hands nowFn to DateToolService. HarnessToolsService (Engine) exposes it as today(), which ModelService (Engine) already holds and already asks for searchEnabled. ModelService puts it on the ModelRequest (Model) it builds per call. PromptFactory (Model) builds the date message from it.

Every new parameter is appended and defaulted, so no existing call site or test changes: `new EngineFactory(this.scope)` in SessionController, `new DateToolService()` in builders.ts, and every `new ModelRequest(...)` in tests.

## Alternatives Rejected

- vi.setSystemTime in the runner. No src change, but the clock is global to the process: two concurrent cases with different pinned dates would share one.
- A nowFn threaded through TurnRunnerFactory and ModelService. A new parameter on two long constructors, and a second clock beside DateToolService's that could drift from it.

## New Interfaces

src/wiring/engine-factory.ts, constructor gains a parameter at the end:

```typescript
export class EngineFactory {
  constructor(
    private scope: PluginScope,
    // The instant a turn treats as now. The eval suite pins it per case; the plugin keeps the system clock.
    private nowFn: () => Date = () => new Date(),
  ) {}
}
```

src/engine/tools/date-tool-service.ts, new method:

```typescript
today(): Today
```

src/engine/tools/harness-tools-service.ts, new method delegating to DateToolService:

```typescript
today(): Today
```

src/model/model-request.ts, new field appended after turnNumber:

```typescript
readonly today: Today = Today.of(),
```

## Edited Lines

- src/wiring/engine-factory.ts:46 - constructor takes nowFn
- src/wiring/engine-factory.ts:158 - `new DateToolService(this.nowFn)`
- src/engine/tools/date-tool-service.ts:13 - today() added below the constructor
- src/engine/tools/harness-tools-service.ts:43 - today() added beside hasSearchEnabled()
- src/model/model-request.ts:22 - today appended after turnNumber
- src/engine/turn/model-service.ts:67 - `this.harnessToolsService.today()` passed after turnNumber
- src/model/prompt/index.ts:29 - `DateMessage.build(request.today)`

The release 3 prompt fixture is unaffected: it holds the system prompt, and the date message is a separate part.

## Out Of Scope

- A clock for anything else that reads the time, such as FakeVault's mtimes, which the suite sets itself.
- Time zones. The runner builds the pinned instant from local date parts at 09:00, and Today reads local date parts, so the zone cancels out.
