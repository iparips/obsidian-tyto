---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Tasks

The commits in order, each leaving bun run test and bun run typecheck green. Do not run bun run verify: it reformats the whole repo.

1. MistralMapper.parseArgs reads non-object arguments as empty, with its tests. Independent of the rest.
2. RequiredArgumentsChecker and its test, in engine/argument-checking. Add the folder to 4-the-turn.md.
3. ToolDispatcher calls it, aSearchingHarness lifted into src/testUtils/builders.ts, and the turn-level tests. Run bun run test and bun run typecheck, and update edit-engine.test.ts:342-354 to expect the checker's reason, per 6-unit-tests.md. It is the only existing test sending an offered tool an incomplete call.
