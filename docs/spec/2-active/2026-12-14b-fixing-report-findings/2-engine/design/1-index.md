---
created: 2026-12-14
updated: 2026-12-14
---

# Design: Sub-spec 2, Engine

## Goal

Clear every finding reports/priorities.md lists for src/engine and for anEngine, as of 2026-12-14, without changing what a user, the model or a test can observe. A finding is fixed only where the fix passes the parent's genuine-improvement test; the rest are suppressed with a reason after the user's review, in [../3-decisions.md](../3-decisions.md).

Every fix is a refactor, so design-format.md's behaviour change table, behaviour sequence and logging sections are dropped. Each reshaped file has a Today | New table instead.

## How Each Fix Is Judged

Each row in the file tables names which of the parent's three tests the fix passes, as one word:

- find: a reader finds a behaviour faster, because a name says what a block does or a concept gets its own class.
- change: a likely change touches fewer places.
- test: a test reaches a branch it could not before.

A row with none of the three is a suppression, and names its decision in 3-decisions.md.

## Files

- [2-constructors.md](2-constructors.md) - the long constructors: which split each class takes, and why it reads better
- [3-turn-files.md](3-turn-files.md) - Today | New for engine's root, turn and the turn-ending files
- [4-tools-and-binding-files.md](4-tools-and-binding-files.md) - Today | New for tools, note-binding, note-editing and skill-gating
- [5-layout.md](5-layout.md) - the folder splits, the docs table, and the edits outside src/engine
- [6-interfaces-publisher-and-model.md](6-interfaces-publisher-and-model.md) - signatures: the publisher interface, ModelCaller, ModelRequestFactory, ModelService
- [7-interfaces-turn-opening.md](7-interfaces-turn-opening.md) - signatures: OpenableResolution, CurrentTurnRepository, TurnOpener, TurnRunnerFactory
- [8-interfaces-dispatcher-parts.md](8-interfaces-dispatcher-parts.md) - signatures: ToolDispatcher's four parts, and the renames
- [9-suppressions.md](9-suppressions.md) - the ESLint suppressions the decisions propose, which land in sub-spec 6
- [../unit-tests/1-index.md](../unit-tests/1-index.md) - new tests, moved tests and the test-file splits
- [../7-tasks.md](../7-tasks.md) - the build order, one commit per row

## Out Of Scope

- The TurnResult rename, which E2 sends to sub-spec 6.
- wiring's own findings, including engine-factory.ts's, which stay with sub-spec 6. This sub-spec edits engine-factory.ts only where a constructor it reshapes is called.
- Moving engine/tests beside each class it tests (see the assumptions in 3-decisions.md).
- Splitting HarnessToolsService into a tool offer and a router. Its offering methods and its execute share searchEnabled, and the split adds a parameter to every reader of the offer while clearing nothing E3 does not.

## References

- [../../2-requirements.md](../../2-requirements.md) - In Scope, as of commit 41ae685: the genuine-improvement test
- [../../3-decisions.md](../../3-decisions.md) - D5 (unions), D6 (tool-schemas split), D7 (resolveFn), D9 (folders), D11 (240-line tests), D16 (anEngine)
- reports/priorities.md, generated 2026-12-14 - every finding and its line
- [docs/developer/architecture/4-the-turn.md](../../../../../developer/architecture/4-the-turn.md) - Engine's Folders table, which the build updates
- src/wiring/engine-factory.ts:109-138 - buildTurnFactory, the one production new TurnRunnerFactory (line 119)
- src/testUtils/builders.ts:71-138 - EnginePartsOptions and anEngine
