---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Build

The re2js build's review parked D5, which replaced re2js with ADR 2's shape check. This file reviews the shape-check build.

## Handoff to Review

2026-12-16. Rebuilt on RegExp (JavaScript) from 3ed1ad1d's spec, with the design's round 4 fixes. `bun run verify` passed on the last commit.

- Two commits: the first takes re2js out and returns every touched file to origin/main's text, and the second adds the check, its callers, their tests and the description sentence. Tasks 2 and 3 share a commit, since the description names the refused shapes the same commit adds.
- The choices refusal gives the pattern's product, as the design review's Des-26 asked, so its expected text in the tests names 2500 and 125000.
- The timing tests were not run red against origin/main in this run. The design reviewer timed the same inputs on plain RegExp on Node 24: 5.7 s, 5.6 s and 3.2 s, each under vitest's 10-second timeout.
- `bun run report:branch`: coverage, fallow and eslint ran clean, and reports/priorities.md lists no file. The judge could not run: its nested Claude is not logged in on the CI runner.

Findings cleared: none; the gate passed first time.
