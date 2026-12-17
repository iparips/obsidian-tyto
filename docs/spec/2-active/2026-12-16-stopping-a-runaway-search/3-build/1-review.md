---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Build

The re2js build's review parked D5, which replaced re2js with ADR 2's shape check. This file reviews the shape-check build.

## Handoff to Review

2026-12-16. Rebuilt on RegExp (JavaScript) from 12295d1e's spec, with the reviews' round 4 fixes. `bun run verify` passed on the last commit.

- Two commits: the first takes re2js out and returns every touched file to origin/main's text, and the second adds the check, its callers, their tests and the description sentence. Tasks 2 and 3 share a commit, since the description names the refused shapes the same commit adds.
- The choices refusal gives the pattern's product, as the design review's Des-26 asked, so its expected text in the tests names 2500 and 125000.
- The timing tests were not run red against origin/main in this run. The design reviewer timed the same inputs on plain RegExp on Node 24: 5.7 s, 5.6 s and 3.2 s, each under vitest's 10-second timeout.
- `bun run report:branch`: coverage, fallow and eslint ran clean, and reports/priorities.md lists no file. The judge first could not run, as its nested Claude was not logged in on the CI runner. Once main signed it in, its findings were fixed under Judge, below.

Findings cleared: none; the gate passed first time.

## Build Review

2026-12-16. Ready: the code follows the design and ADR 2's rule, and the three findings were naming and test placement, all fixed. `bun run verify` passes on the fixed tree. Coverage is in [3-test-coverage.md](3-test-coverage.md).

### Build-1: The refusal-text builders are named as if they refused [fixed]

PatternShapeChecker.refuseGroup and PatternShapeChecker.refuseChoices (Search, new) in src/search/pattern-shape-checker.ts build and return a string, and refuse nothing. code-generation names a method that constructs a value with build.

Fixed: renamed PatternShapeChecker.buildGroupRefusal and PatternShapeChecker.buildChoicesRefusal.

### Build-2: The harness's shape-refusal test sits under "when the expression is invalid" [fixed]

src/engine/tools/tests/harness-tools-grep.test.ts put `.*.*.*z`, a valid expression, between the two invalid-expression tests, so its group misstates the context.

Fixed: moved into its own group, "when the expression is valid but its shape could freeze the search".

### Build-3: A NoteGrep group named for a valid expression holds an invalid one [fixed]

src/search/grep/tests/note-grep.test.ts grouped `(a)+(` under "when the expression is valid but its shape is refused", though the test is about an invalid expression.

Fixed: renamed the group "when the expression is invalid and its shape is refused too".

### Build-4: NoteGrep's tests assert the group refusal's reason but not the choices refusal's [rejected]

The test plan reads "refuses ._\s._\s.*dentist with its reason", and that NoteGrep test asserts only the time.

Rejected: both refusals take one NoteGrep.find branch, which "gives the refusal as the reason" covers, and the harness test asserts the choices text end to end. A second test would cover the branch twice.

### Checks

| Check             | Result                                                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spec delta        | Pass. Both rules, their order, the counts, the refusal texts and the description sentence match 3-changed-members.md word for word. NoteGrep checks after compiling, TagReader before. re2js is gone from the tree |
| Unrequested edits | Pass. Every changed line is one the design names                                                                                                                                                                   |
| New branch tests  | Pass. Every new branch is covered; see 3-test-coverage.md                                                                                                                                                          |
| Leftovers         | Pass. No TODO, debug output, local path or story number                                                                                                                                                            |
| Rules             | Build-1 to Build-3, fixed. Files and functions are within limits; src/search holds eight files                                                                                                                     |
| Repo rules        | Pass. The handoff records report:branch clean bar the judge, which cannot log in on the runner; the fixes change names only                                                                                        |
| Suppressions      | Pass. The diff adds none                                                                                                                                                                                           |
| Line moves        | Pass. No findings were cleared. PatternRepeat.countRangeChoices has one caller but a name worth reading, and keeps PatternRepeat.countChoices to one level of branching                                            |
| Gate              | Pass. `bun run verify` on the fixed tree                                                                                                                                                                           |

The timing tests were run red here, the handoff's one open point: with the check disabled, all six new refusal and timing tests failed, the timing ones at 3.9 to 5.1 seconds on Node 24.

### Open questions

None.

### Pre-existing

None found on the path the build touched.

## Judge

The branch report's judge ran on 2026-12-17, once main signed it in. Its findings, each read against the code before acting:

- PatternRepeat.read builds a new PatternRepeat, so it is now buildFromQuantifier, by the naming rule for factories. [fixed]
- The test helpers millisecondsToFind, choicesOf and refusalOf did not start with a verb, and two held "of". They are now measureMillisecondsToFind, getChoicesForQuantifier and getRefusalReason. [fixed]
- PatternShapeChecker.findRepeats built an unnamed { token, previous } pair. It now maps each quantifier token straight to a PatternRepeat. [fixed]
- On the rerun, the PatternRepeat class header restated its members. It is gone, and the one reason it held, why a fixed count counts 1, sits beside that line. [fixed]

After the fixes, `bun run verify` passes and the report's coverage, fallow and eslint steps list no file.
