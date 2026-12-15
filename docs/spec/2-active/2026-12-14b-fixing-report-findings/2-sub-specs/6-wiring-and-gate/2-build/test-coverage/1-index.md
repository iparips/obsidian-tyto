# Test Coverage: Sub-spec 6

Every function in src/wiring and src/main.ts runs in a test: test:coverage reports 100 percent of functions and the gate lists nothing. Markers: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-wiring.md](2-wiring.md) - EngineFactory, HarnessToolsFactory, SessionChannels, SessionStartingPoint, SessionPanelPropsBuilder and SessionController
- [3-main-and-gate.md](3-main-and-gate.md) - TytoPlugin and CoverageGate

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Plugin["TytoPlugin [Plugin]<br/>addStartSessionEntryPoints, buildSessionController"]
    Controller["SessionController [Wiring]<br/>constructor, hostFor"]
    Builder["SessionPanelPropsBuilder [Wiring]<br/>constructor, build, buildRecordProps, buildModelProvider"]
    Start["SessionStartingPoint [Wiring, new]<br/>fresh, restoredFrom"]
    Channels["SessionChannels [Wiring, new]<br/>forLeaf, buildSessionProgress, buildEngineAskers, buildEnginePanelProps"]
    Factory["EngineFactory [Wiring]<br/>build, buildTurnFactory"]
    Harness["HarnessToolsFactory [Wiring, new]<br/>buildHarnessTools, buildSearchTools"]
    Gate["CoverageGate [Report, new]<br/>listGaps"]

    Plugin --> Controller
    Controller --> Builder
    Builder --> Start
    Builder --> Channels
    Builder --> Factory
    Factory --> Harness
```

Arrows: uses-relationship (client to supplier).

## Gaps

- scripts/coverage-gate.mjs has no unit test. It reads one file and sets the exit code; the scratch check in [../2-review.md](../2-review.md) showed it failing verify.
- SessionStartingPoint's repositories, and HarnessToolsFactory's writer and locator, are reached through the builder and engine tests rather than tests of their own, as unit-tests/4-moved-and-changed.md planned.
