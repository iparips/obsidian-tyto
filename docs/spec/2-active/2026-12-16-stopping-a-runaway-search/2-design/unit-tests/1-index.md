---
created: 2026-12-16
updated: 2026-12-16
---

# Unit Tests: Stopping A Search Pattern That Would Freeze Obsidian

The unit-test plan, per method, and the test doubles it runs on.

- [2-new-classes.md](2-new-classes.md) - PatternScan, PatternScanner, matchInWorker and BlobWorker (Search, new)
- [3-changed-methods.md](3-changed-methods.md) - NoteExcerpt, NoteGrep, TagReader (Search), SearchToolsService (Engine) and HarnessToolsFactory (Wiring)

## Test Doubles

The suite runs under happy-dom, which has no Worker. Each double is a WorkerPort (Search, new), in src/testUtils/search/:

- InlineWorker (Search, new) - runs matchInWorker in-process, replying synchronously inside post. aPatternScanner() builds on it, so every existing grep and tag test runs the real PatternScan and the real worker body.
- ThreadWorker (Search, new) - a node:worker_threads Worker on MATCH_IN_WORKER_SOURCE, behind a shim building a WorkerScope from parentPort. aThreadScanner(noteLimitMs) builds on it, to stop a real catastrophic pattern. Its import of a Node builtin waits on D4 in [../6-decisions.md](../6-decisions.md).
- ScriptedWorker (Search, new) - records what was posted, and replies or fails when a test says, for PatternScan's timer under vi.useFakeTimers.

pattern-scanners.ts holds aPatternScanner, aThreadScanner, and aScannerFailingFrom(workerNumber). That one counts the workers its scanner creates: those before workerNumber run inline, and that one and later ones fail at once.

Timing tests on a real thread use a 100 ms limit. The started reply means worker start-up is never timed, so a loaded CI runner does not flake them.
