---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Model-Engine Cycle: Requirements

## Motivation

Dependencies point one way: engine uses model, so model should import nothing from engine. Model breaks that rule by reading engine's values, which is the open model-engine cycle the architecture overview records.

The cycle is narrower than the overview says. Model no longer reads OpenNote (Engine). Today it reads one engine value in production code, NoteDetails (Engine), in two files.

2026-12-09f-forgetting-earlier-turns widens it by one. Its history code in src/model/history reads TurnEndingKind (Engine Turn Ending), a choice taken there so that spec changes no package boundary (its D10). This spec closes the cycle by moving both values out of engine, in one change, with no behaviour change.

## Prerequisites

- 2026-12-09f-forgetting-earlier-turns, in docs/spec/3-archived. It adds the TurnEndingKind reads this spec moves. Verify its build has merged to main before starting: src/model/history exists and imports TurnEndingKind from engine.

## In Scope

- Move NoteDetails and TurnEndingKind to a home both model and engine may import (D1).
- Update every importer. Today that is NoteDetails in 5 production files and TurnEndingKind in 15, across engine, session and the eval harness, plus their tests and whatever src/model/history adds.
- Afterwards, nothing under src/model imports from src/engine, tests included. One model test reads TOOL_SCHEMAS (Engine) today: src/model/providers/tests/mistral-provider.test.ts.
- Rewrite the overview's model-engine bullet under The Dependency Rule: the cycle is closed, and only the engine-session cycle remains open.
- No behaviour change. The unit suite and the release 3 fixture test pass unchanged, apart from import lines.

## Out Of Scope

- The engine-session cycle, the other one the overview records. It moves different values and is its own change.

## References

### Task

- src/engine/note-editing/note-details.ts - open first: the value that moves, and what it depends on
- src/engine/turn/ending/turn-ending-kind.ts - the other value that moves
- src/model/model-request.ts and src/model/prompt/note-context-message.ts - model's two production reads of engine today
- src/model/providers/tests/mistral-provider.test.ts - the one model test reading engine

### Project

- [../../3-archived/2026-12-09f-forgetting-earlier-turns/3-decisions.md](../../3-archived/2026-12-09f-forgetting-earlier-turns/3-decisions.md) - D10, which deferred the TurnEndingKind move to here

### Architecture

- [docs/developer/architecture/1-overview.md](../../../developer/architecture/1-overview.md) - The Dependency Rule and Three Kinds Of Package: where a value read by two packages may live
