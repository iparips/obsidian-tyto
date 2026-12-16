---
created: 2026-12-15
updated: 2026-12-15
---

# Build Review: Sub-spec 6, Wiring, Main And The Gate

The build's self-review, then where the build departed from the design and why.

## Build Review

2026-12-15. Verdict: no findings needing a fix. Ready for a PR once the user runs the Evals workflow on this branch and installs the build into a test vault. Coverage is in [test-coverage/1-index.md](test-coverage/1-index.md).

No findings: every departure from the design is a build note below, and the three that made the spec wrong are written back into the design files.

### Checks

| Check             | Result                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass, with eight departures recorded as Bld-1 to Bld-8; D6.1 to D6.8 taken by default and recorded in the decisions folder                      |
| Unrequested edits | Pass: the rest of the diff is the TurnEnding rename, import paths, and prettier's re-pad of 7-the-panel.md's table                              |
| New branch tests  | Pass: every new function runs in a test; scripts/coverage-gate.mjs has none, as 4-moved-and-changed.md planned, and the scratch check covers it |
| Leftovers         | Pass: no TODO, debug logging, local path or story number in the diff                                                                            |
| Report            | Pass: bun run report lists no source or test file, and no security finding                                                                      |
| Regression checks | Pass, on scratch changes since discarded: a loop in note-grep.ts fails lint; an unused export fails lint:fallow                                 |
| Coverage gate     | Pass: with harness-tools-factory.test.ts removed, test:coverage failed naming src/wiring/harness-tools-factory.ts:66                            |
| Suppressions      | Pass: G1 to G7 each failed lint on exactly the rows 04-suppressions.md gives that commit, before the comments went in                           |

### Open questions

- The parent's end-to-end checks are the user's: the Evals workflow on this branch, since W3 changes how every eval run builds its engine, and the build installed into a test vault.
- The Build workflow's two new steps run green only once the branch has a pull request.

### Pre-existing

None found on the lines the build touched.

## Build Notes

### Bld-1: A block disable needs an enable, and both need a reason

obsidianmd's recommended config sets eslint-comments/disable-enable-pair without allowWholeFile, and eslint-comments/require-description. A file-level max-classes-per-file disable therefore ends the file with a described enable. 04-suppressions.md's comment forms now say so.

### Bld-2: ESLint ignores coverage/

test:coverage writes coverage/, whose HTML reporter scripts carry bare eslint-disable comments, and ESLint does not read .gitignore. verify failed on them until eslint.config.mjs ignored the folder. 03-gate.md now says so.

### Bld-3: A coverage gap carries its function's name

CoverageGaps (Report) puts an untested function's name in title and says only "No test runs it." in message. Without title the gate named no function, which 08-tasks.md's scratch check asks for. listGaps keeps title, and interfaces/3-panel-side.md and 09-docs.md say so.

### Bld-4: The HarnessToolsFactory test globs rather than greps

05-wiring.md said a grep; the unit-test outline said a search. Glob and grep both record found paths through the same skills-path read, and a glob needs no date span or tag reader.

### Bld-5: The builder's build reads the provider off a static

build(host, start) ran to 21 lines with the MistralProvider construction inline. buildModelProvider (Wiring, new) names the provider the settings choose.

### Bld-6: aSnapshot moved to src/testUtils/session-snapshots.ts

The builder test and the new session-starting-point.test.ts both read it, and a copy would be a clone fallow's dupes check fails.

### Bld-7: Two test helpers the design did not name

aYesterdayResolvingModel in engine-factory.test.ts brings runTurn under 20 lines. aStoredSession in session-controller.test.ts holds one entry rather than none, so the new startNewSession test can show the entries going; aBoundSession's three tests assert on retargets, which the entry does not touch.

### Bld-8: The obsidian mock's Command gains icon and callback

main.ts registers its command with both, and main.test.ts calls the callback.
