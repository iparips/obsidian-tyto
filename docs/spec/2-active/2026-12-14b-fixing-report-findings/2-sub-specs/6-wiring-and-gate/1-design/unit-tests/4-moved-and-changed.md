---
created: 2026-12-15
updated: 2026-12-15
---

# Unit Tests: Methods That Move Or Change Shape

Methods the build moves or re-signs without a new branch. Each names the test that already reaches it, so no new test is written for it; the coverage gate proves each still runs.

## HarnessToolsFactory

In src/wiring/tests/engine-factory.test.ts, reached through EngineFactory.build.

### buildTargetNoteWriter and buildNoteLocator

```text
moved from EngineFactory unchanged
```

The date tests resolve a turn against the note, which runs both.

## EngineFactory

In src/wiring/tests/engine-factory.test.ts.

### build

```text
editEngine over repositories.sessions, a turn runner factory from the four inputs, and progress
```

No new test. The three existing tests, the pinned clock, the daily-note format and the system clock, keep their outlines with the new call.

## SessionChannels

In src/wiring/tests/session-channels.test.ts.

### forLeaf

```text
notices over the leaf's isVisible and reveal; listeners; askers over the notices and openMode
```

Every SessionChannels test builds through it; the finished-notice case proves the leaf reaches the notices.

### buildSessionProgress

```text
new SessionProgress(listeners, transcript)
```

Every channel case in buildEnginePanelProps publishes through it.

## SessionStartingPoint

In src/wiring/tests/session-starting-point.test.ts.

### fresh

```text
no entries; a SessionRepository bound to nothing; an empty TranscriptRepository
```

```text
holds no entries when the session is built rather than restored
```

### restoredFrom

```text
entries plus a restored line, stamped when writtenAt is a valid number, none when the record holds no entries
repositories restored from the record's messages and counts
```

```text
restores the stored entries into the panel, saying where the session came back
adds no restored line when the record holds no entries
stamps the restored line when the record says it was written
leaves the restored line unstamped when the record was written before the field existed
leaves the restored line unstamped when the stored time is not a number
```

The repositories half stays reached through the builder's transcript and record tests, which read it as the panel does.

## SessionController

### constructor

```text
leaf = new SessionLeaf(scope.app); store = new SessionFileStore(scope.app.vault.adapter, manifest.dir)
```

Every test in src/wiring/tests/session-controller.test.ts constructs through controllerOver, and the reopened-leaf and stored-session cases read the store at the manifest's folder.

## TytoPlugin

In src/tests/main.test.ts.

### buildSessionController and addStartSessionEntryPoints

Reached by the ribbon and command cases under onload, in [3-main-and-gate.md](3-main-and-gate.md).

## Eval Harness

### RunSession.buildEngine

```text
target parameter dropped; build takes { sessions, transcript }
```

src/testUtils/evals/run/tests/run-session.test.ts and turn-driver.test.ts reach it unchanged, and the Evals workflow is its end-to-end check.

## Coverage Gate Entry

### scripts/coverage-gate.mjs

No unit test: it reads one file, calls CoverageGate.listGaps and sets the exit code. 08-tasks.md's scratch check, a test removed on a scratch change, proves it fails verify.
