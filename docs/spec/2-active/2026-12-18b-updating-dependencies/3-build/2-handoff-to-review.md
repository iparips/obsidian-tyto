---
created: 2026-12-18
updated: 2026-12-18
---

# Handoff To Review: Updating The Dependencies

2026-12-18, base commit 569a151a on main, gate `bun run verify` passing on a112fe90 under Bun 1.4.5.

- No departures. The build order ran as written: Bun, the minor and patch updates, TypeScript 6.0.3, Vitest 5.1.2, jest-dom 8.0.0, each its own commit.
- D1 and D2 took their recommendations: TypeScript 7 and ESLint 10 are held back, and stay open for Ilya.
- Verify produced no reformatting at any step, so there is no whitespace commit.
- Verify on the jest-dom commit failed once with a SIGSEGV in a Vitest fork worker, in src/model/prompt/tests/system-prompt-search.test.ts, which does not touch jest-dom. A rerun of the same tree passed. Treated as a flake, not fixed.
- `bun run report:branch` lists no file: no file under src changed.

Findings cleared:

- TS5107 on moduleResolution node10, and 13 typescript-eslint no-unsafe errors in src/testUtils/evals from @types/node no longer loading by default under TypeScript 6 (tsconfig.json): bundler resolution and a types list naming node.
