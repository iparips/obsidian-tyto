---
created: 2026-12-15
updated: 2026-12-15
---

# New Interfaces: Engine Side

## W2: src/engine/turn/ending/turn-ending.ts, renamed

TurnResult (Engine Turn Ending) becomes TurnEnding, and turn-result.ts becomes turn-ending.ts, per E2. Members unchanged. The rename is done when a repo-wide grep for TurnResult, turnResult and aTurnResult returns nothing outside docs/spec.

## W3: engine-factory.ts, changed

```typescript
// The two a session's engine records into. A recorded step indexes into the
// history, so the conversation and the transcript travel together.
export interface SessionRepositories {
  sessions: SessionRepository
  transcript: TranscriptRepository
}

export class EngineFactory {
  constructor(scope: PluginScope, nowFn: () => Date = () => new Date())

  // Changed: file is gone, and the two repositories arrive as one value.
  build(
    modelProvider: ChatProvider,
    progress: TurnProgressPublisher,
    askers: EngineAskers,
    repositories: SessionRepositories,
  ): EditEngine
}
```

Callers: SessionPanelPropsBuilder, src/testUtils/evals/run/run-session.ts:104 and the engine-factory test. run-session's buildEngine loses its target parameter, which only build read.

## W3: harness-tools-factory.ts, new

```typescript
// The tools that read the vault and run commands. They hold nothing of a
// session, so every engine gets fresh ones from the plugin scope.
export class HarnessToolsFactory {
  constructor(scope: PluginScope, nowFn: () => Date)

  buildHarnessTools(): HarnessToolsService
  buildTargetNoteWriter(): TargetNoteWriter
  buildNoteLocator(): WorkspaceNoteLocator
}
```

The three methods move from EngineFactory with their comments. buildHarnessTools calls a private buildSearchTools for the SearchToolsService, whose skills-path arrow still reads the scope at search time.
