---
created: 2026-12-16
updated: 2026-12-16
---

# Decisions: Design

No open decisions. D1 to D3, in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md), settled the approach.

## Assumptions

- Obsidian's mobile webviews start a Worker from a blob URL, as its desktop Electron does. If one does not, every grep on that device refuses with the worker-failed message, and falling back to a shape check there becomes a decision.
- matchInWorker's toString text survives `bun build --minify` as a self-contained expression: the minifier renames its locals consistently and injects no helper for the syntax it uses. If not, the worker fails on start and every grep refuses; the first acceptance check catches it, and the fix is shipping the source as a string literal.
- Terminating a worker_threads Worker interrupts a regex mid-match, as V8's terminate does in a browser. If not, the thread test still resolves at its limit, but vitest's teardown waits on the thread until the match ends.
- Copying every admitted note's text into the worker once per call costs far less than the freeze it removes. If a large vault makes a plain search noticeably slower, sending the texts in batches is the follow-up.
