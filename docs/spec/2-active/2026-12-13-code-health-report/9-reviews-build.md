---
created: 2026-12-13
updated: 2026-12-13
---

# Reviews: Build

## Build Review

2026-12-13. Self-review: four defects in scripts/report.mjs fixed, two open for the user. Ready once both open findings are answered. Test coverage is in [5-test-coverage.md](5-test-coverage.md).

### Build-1: scripts/report.mjs is over the code-generation limits [open]

324 lines after prettier, against 120. buildCitySteps runs to about 100 lines and buildSteps to about 50, against 20 per function; both are step tables, not logic.

Open: move the two step tables into a declaration-only scripts/report-steps.mjs, which the file limit exempts, leaving the runner near 130 lines. That moves the design's one-file layout, so it waits for the user.

### Build-2: The Java version parse has no test [open]

findCityBlocker reads the major version out of java -version, which is parsing a tool's output, the case design/6-build.md says to test. No run had a Java older than 22.

Open: either add scripts/tests/report.test.mjs with the include widened as 6-build.md describes, or accept the preflight as untested since every other branch was exercised by a real run.

### Build-3: A month back from the 31st overshot into the next month [fixed]

dateAgo called setMonth with today's day, so on 31 March the month window started on 3 March rather than 28 February.

Fixed: dateAgo steps back from the first of the month and clamps the day to the target month's length; checked for 31 March, 5 January and 29 February 2024.

### Build-4: Any signal reported as a timeout [fixed]

runProcess wrote "stopped after N seconds" whenever the child exited on a signal, so a process killed by anything else read as a timeout.

Fixed: a timedOut flag set by the timer decides the note; any other signal is named as it is.

### Build-5: SIGINT could kill a finished step's process group [fixed]

running kept the last child after it exited, so a Ctrl-C between steps sent SIGKILL to a stale group id.

Fixed: finish clears running. A SIGINT during coverage then exited 130 with no vitest left.

### Build-6: A spawn failure printed an empty log tail [fixed]

A step that never started has an empty log, which printed as "last 1 lines" and a blank line.

Fixed: empty lines are dropped before the tail is taken.

### Checks

| Check             | Result                                                                                                                                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Steps, exit-code rule, timeouts, output tree and windows match design/2-report-script.md. The preflight checks Java before ccsh, since ccsh --version also fails without Java; the design now says so. The acceptance check on estimated coverage missed files outside src and is now fixed. |
| Unrequested edits | None. Every changed line maps to a design file. docs/developer/2-releasing.md and version-bump.mjs were already modified before this build and are not part of it.                                                                                                                           |
| New branch tests  | No unit tests, as planned. 5-test-coverage.md records which run exercised each branch; Build-2 is the gap.                                                                                                                                                                                   |
| Leftovers         | No TODOs, debug output, local paths or story numbers in the script, the configs or the docs.                                                                                                                                                                                                 |

### Open questions

- Build-1: split the step tables out of scripts/report.mjs, or keep one file as designed.
- Build-2: add a test for the Java version parse, or accept it untested.
- The fallow viz check was verified from the file only: the browser could not load a local copy, so the lenses were not seen rendered.

### Pre-existing

- vite is imported by src/testUtils/evals without being listed in package.json, per fallow dead-code.
- tslib is a dev dependency nothing imports, per fallow dead-code.
- TurnSpendReport is exported from both src/session/models/panel-state.ts and src/session/session-listeners.ts.
