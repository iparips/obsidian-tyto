---
created: 2026-12-15
updated: 2026-12-15
---

# New Interfaces: Panel Side And The Gate

## W4: session-channels.ts, new

```typescript
// Whether the session's leaf is on screen, and how to put it there. Only the
// plugin can answer either, and only the user's own click may open it (FR27).
export interface LeafPresence {
  isVisible: () => boolean
  reveal: () => void
}

// The props that come off the engine rather than off the plugin.
export type EnginePanelProps = Pick<SessionPanelProps /* the twelve keys, as today */>

// Everything one session publishes on and parks on, built together so the panel
// and the engine reach the same set.
export class SessionChannels {
  private constructor(session: SessionListeners, askers: TurnAskersService, notices: TurnNotices)

  static forLeaf(leaf: LeafPresence, openMode: OpenMode): SessionChannels
  buildSessionProgress(transcript: TranscriptRepository): SessionProgress
  buildEngineAskers(): EngineAskers
  buildEnginePanelProps(engine: EditEngine): EnginePanelProps
}
```

LeafPresence and EnginePanelProps move from session-panel-props-builder.ts. forLeaf is today's channelsFor, buildEnginePanelProps today's enginePanelProps with each `listener` named listenerFn, and buildEngineAskers the object literal in today's engineFor. The fields stay private: the builder reaches them through these methods.

## W5: session-starting-point.ts, new

```typescript
// What a session starts from: the panel's entries and the repositories its
// engine records into. Fresh starts empty; restored starts from the record.
export class SessionStartingPoint {
  private constructor(
    readonly entries: PanelItem[],
    readonly repositories: SessionRepositories,
  )

  static fresh(): SessionStartingPoint
  static restoredFrom(stored: SessionSnapshot): SessionStartingPoint
}
```

entriesIn, countsIn and writtenAt move here from SessionPanelPropsBuilder as private statics, with their comments. fresh is today's buildInitialSessionProps arguments: no entries, `new SessionRepository(null)`, `new TranscriptRepository()`. restoredFrom is today's buildFromSessionSnapshot arguments.

## W5: session-panel-props-builder.ts, changed

```typescript
// What the plugin side lends one panel: its leaf, a way to start over, and the
// backgrounded registration only the plugin can make.
export interface PanelHost {
  leaf: LeafPresence
  startNewSessionFn: () => void
  onObsidianBackgroundedFn: (listenerFn: () => void) => () => void
}

export class SessionPanelPropsBuilder {
  // Changed: the plugin scope replaces settings, the engine factory and the active note.
  constructor(
    scope: PluginScope,
    followEngineFn: (engine: EditEngine) => void,
    store: SessionFileStore,
    pluginVersion = 'unknown',
  )

  buildInitialSessionProps(host: PanelHost): SessionPanelProps
  buildFromSessionSnapshot(stored: SessionSnapshot, host: PanelHost): SessionPanelProps
}
```

The constructor keeps today's order with three parameters removed and scope in settings's place, so pluginVersion keeps its default.

## W6: session-controller.ts, changed

```typescript
// The two registrations only the plugin can make, since each ties a listener to
// the plugin's lifecycle.
export interface ObsidianEventRegistrations {
  onObsidianFileOpenedFn: (listenerFn: (file: TFile | null) => void) => void
  onObsidianBackgroundedFn: (listenerFn: () => void) => () => void
}

export class SessionController {
  // Changed: builds its SessionLeaf and SessionFileStore from the scope and the manifest.
  constructor(
    scope: PluginScope,
    events: ObsidianEventRegistrations,
    manifest: Pick<PluginManifest, 'dir' | 'version'>,
  )
}
```

openSession and readPanelPropsFromSessionStore keep their signatures.

## F1: scripts/code-health-report/report-page/coverage-gate.mjs, new

```javascript
// The coverage findings the report would list, read from vitest's
// coverage-final.json, so verify fails on exactly what the report shows.
export class CoverageGate {
  // Each gap as { path, line, group, title, message }, path relative to root.
  static listGaps(coverageFinal, root)
}
```

The package exports it as code-health-report/coverage-gate, its one exports entry (D6.6). listGaps builds each file through CoverageSummary.build and CoverageGaps.toFindings, and repo paths through FileFindings.toRepoPath, all three imported by relative path inside the package.

scripts/coverage-gate.mjs, in Tyto, is the entry test:coverage runs: it imports CoverageGate by the package name, reads coverage/coverage-final.json (D6.8), prints each gap as `path:line group title: message`, the title the function's name where it has one, and sets the exit code to 1 when there is any.

Built with title added to the gap: without it, an untested function's gap reads 'No test runs it.' and names no function, which 08-tasks.md's scratch check needs.
