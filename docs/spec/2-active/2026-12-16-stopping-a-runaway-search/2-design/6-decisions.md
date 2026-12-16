---
created: 2026-12-16
updated: 2026-12-16
---

# Decisions: Design

D1 to D3, in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md), settled the approach.

## Decisions

### D4: May one test helper import Node's worker threads, or should no unit test run a real worker? [open, blocking]

The unit tests run under happy-dom, which has no Worker. To prove a catastrophic pattern really is stopped, a test double, src/testUtils/search/thread-worker.ts, would start a real thread through `node:worker_threads`. Lint fails that import: the obsidianmd/no-nodejs-modules rule warns on any Node builtin, and verify allows no warnings. Today the rule is off only for the build scripts and four eval files (eslint.config.mjs:60-85 and 238-248). CONTRIBUTING.md counts any such exemption as a suppression, which lands only on your explicit decision.

Scenario: a later change breaks how the worker is stopped, so terminate no longer ends a stalled match.

- Exempt the one file: a unit test runs `(\w+\s?)+$` in a real thread and fails within a second, in CI, on that change.
- No real thread: the tests drive the timer through a scripted fake, so they still pass. Only the hand-run acceptance check in Obsidian catches it.

| Option                                                                    | Cost                                                                                                  |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Turn the rule off for src/testUtils/search/thread-worker.ts alone         | One eslint config entry, with your decision as its reason; test-only code, never shipped              |
| No real-thread test; the scripted fake and the acceptance checks cover it | The suite never runs the shipped worker source, so a bundling or terminate fault shows first by hand  |

Blocks the build's tests for the stop, and the requirement that a unit test stops a catastrophic pattern in a real worker thread.

Recommend the one-file exemption: it is the only automated check that the shipped source runs and is stopped.

## Assumptions

- Obsidian's mobile webviews start a Worker from a blob URL, as its desktop Electron does. If one does not, every grep on that device refuses with the worker-failed message, and falling back to a shape check there becomes a decision.
- matchInWorker's (Search, new) toString text survives `bun build --minify` as a self-contained expression. Verify runs the unminified build:dev, so the build's first task checks the minified bundle by hand. If it fails, the worker fails on start and every grep refuses; the fix is shipping the source as a string literal.
- Terminating a worker_threads Worker interrupts a regex mid-match, as V8's terminate does in a browser. The build's first task checks it with a scratch test. If it does not, the thread test still resolves at its limit, but vitest's teardown waits on the thread until the match ends.
- Copying every admitted note's text into the worker once per call costs far less than the freeze it removes. The copy happens before the started reply, so it never counts against the limit. If a large vault makes a plain search noticeably slower, sending the texts in batches is the follow-up.
