---
created: 2026-12-15
updated: 2026-12-15
---

# The Gate

Every report finding fails the build once this sub-spec lands: the ESLint rules in bun run lint, coverage, complexity, duplication, unused code and security in verify and the Build workflow. The rules gate src only, source and test code together, per D8 and D17.

## One ESLint Config (D6.1)

The report rules move into eslint.config.mjs at error, and eslint.report.config.mjs is deleted once the main config holds them all. The report's eslint step then drops `--config eslint.report.config.mjs` and lints src with the config lint runs, so a rule cannot be reported without being gated, or gated without being reported.

The moved rules keep their options byte for byte, with two changes the parent settled: D7's `current` filter is already in the naming rule, and D3.8's .tsx block joins as sub-spec 3 wrote it in its 08-suppressions.md. Severity becomes 'error'. LANGUAGE does not move: the main config's `**/*.{ts,cts,mts,tsx}` block already sets the parser's projectService.

## eslint.config.mjs When Done

Constants join the top of the file, from the report config: LOOPS, RULES and the loop selectors, plus ON_CHANGE, the existing onChange selector lifted out so two blocks can share it, and HOOK_IN_TSX from D3.8.

| Block                    | files, ignores                                     | Rules                                                                                                                          |
| ------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| .tsx onChange (existing) | src/\*\*/\*.tsx                                    | no-restricted-syntax: the loop selectors, then ON_CHANGE                                                                       |
| Source limits (new)      | src/\*\*/\*.{ts,tsx}; TEST_FILES, src/\*\*/\*.d.ts | RULES at error                                                                                                                 |
| Source .tsx (new, D3.8)  | src/\*\*/\*.tsx; TEST_FILES                        | max-lines-per-function 60; no-restricted-syntax: loops, ON_CHANGE, the two hook selectors                                      |
| Test limits (new)        | TEST_FILES; src/\*\*/\*.d.ts                       | RULES, max-lines 240, max-lines-per-function off, tests/max-lines-per-function 20; no-restricted-syntax: loops, then ON_CHANGE |

A later no-restricted-syntax replaces an earlier one's options rather than adding to them. So every block setting it lists the loops and ON_CHANGE again, and the Source .tsx block sits after Source limits. The Test limits block lists ON_CHANGE too: without it, its loop-only list would replace the existing block's options for test .tsx files and drop the onChange check, as a scratch config showed on 2026-12-15. The selector cannot match a .ts file, so listing it for every test file costs nothing.

The `tests` plugin keeps its name, so a suppression reads `tests/max-lines-per-function`, as the report already prints it. Its rule comes from scripts/eslint/function-length-outside-describe.mjs, imported as the report config imports it.

The builder checks the layout with `eslint --print-config` on one file of each kind: src/session/views/InputRow.tsx, src/search/grep/note-grep.ts, src/session/views/tests/SessionPanel.test.tsx and src/wiring/tests/engine-factory.test.ts.

## A Rule A Commit, Each With Its Suppressions

ESLint reports a disable comment for a rule that never fired as an unused directive, an error under this repo's config: checked on 2026-12-15 by linting src/wiring/active-note.ts with a max-params comment added. So a suppression cannot land before its rule, and a rule cannot land before its last finding is fixed or suppressed. Each G commit promotes one family and adds every suppression for it, and lint passes at each.

| Commit | Promotes                                                                  | Suppressions it adds, per 04-suppressions.md | Needs first    |
| ------ | ------------------------------------------------------------------------- | -------------------------------------------- | -------------- |
| G1     | max-classes-per-file                                                      | 9 file-level                                 | nothing        |
| G2     | max-params                                                                | 19                                           | W3, W5, W6     |
| G3     | no-restricted-syntax, max-depth; the loop and hook selectors in .tsx      | 16 sites, block or next-line                 | nothing        |
| G4     | max-lines-per-function, tests/max-lines-per-function, complexity; .tsx 60 | 21, one of them added to a G2 comment        | W3, W5, W6, W7 |
| G5     | max-lines                                                                 | none                                         | W3, W5         |
| G6     | no-param-reassign                                                         | 1                                            | nothing        |
| G7     | @typescript-eslint/naming-convention                                      | 2 lines, 4 names, D13                        | W1, W2, W4     |
| G8     | none: deletes eslint.report.config.mjs and repoints the report            | none                                         | G1 to G7       |

A line carrying two rules, such as note-grep.ts's searched with max-params and max-lines-per-function, gets one comment naming both. G2 writes it naming one rule, and G4 adds the second.

G8 also changes scripts/tests/test-files.test.mjs, which reads the report config's globs today and will read eslint.config.mjs's. Its findSourceBlock matches the first block whose files include src/\*\*/\*.{ts,tsx}, which in eslint.config.mjs is the no-restricted-imports block at line 55. So it finds the Source limits block by its rules instead, the block whose rules set max-params, as findTestBlock already finds the test block by tests/max-lines-per-function. Its describe heading becomes eslint.config.mjs. The docs are in [09-docs.md](09-docs.md).

## fallow In verify And CI (D6.3)

One script, so verify and CI run the same thing:

```json
"lint:fallow": "fallow --skip dupes --coverage reports/coverage/coverage-final.json --quiet && fallow dupes --fail-on-issues --quiet && fallow security --fail-on-issues --quiet"
```

| Check     | Fails on                                                          | Thresholds                                         |
| --------- | ----------------------------------------------------------------- | -------------------------------------------------- |
| dead-code | any error-severity finding: unused files, exports, types, members | fallow's defaults, as the report reads them        |
| health    | a function past a threshold, with measured CRAP from coverage     | cyclomatic 20, cognitive 15, CRAP 30: the report's |
| dupes     | any clone, which bare fallow reports without failing              | fallow's defaults                                  |
| security  | any candidate not under a fallow-ignore comment                   | none to set                                        |

health needs the coverage file, which is why lint:fallow runs after test:coverage, and why F2 lands after F1: reports/ is gitignored, so a fresh checkout has no coverage file until test:coverage writes one, and fallow exits 2 without it. In a depth-1 clone, health with coverage gave the same result as the full worktree, so the Build job's shallow checkout needs no change. Without it fallow estimates CRAP, and on 2026-12-15 its estimate failed transcript-entry-lines.ts's `of` at 43.1, a function the measured coverage puts at 12.7.

Each threshold is the one the report already applies, read from .fallowrc.jsonc and fallow's defaults, so nothing new is chosen. Run in this worktree on 2026-12-15, bare fallow with coverage failed only on aChoiceEntry; dupes and security exited 0.

## Coverage In verify And CI (D6.2)

```json
"test:coverage": "vitest run --coverage --no-watch && bun scripts/coverage-gate.mjs"
```

vitest writes reports/coverage/coverage-final.json, as the report's coverage step does. scripts/coverage-gate.mjs reads it, runs each file through the report's CoverageSummary.build and CoverageGaps.toFindings, prints each finding as path, line and message, and exits 1 if there is any. An untested function or a file under 80 percent of lines fails it, measured exactly as the report measures.

## verify And The Build Workflow

```json
"verify": "bun run typecheck && bun run test:coverage && bun run lint && bun run lint:fallow && bun run format && bun run build:dev"
```

test:coverage replaces test in verify, since it runs the same suite. bun run test stays as it is, the fast loop without coverage.

build.yml's job keeps one step per check, as its comment asks. Test becomes "Test, with the coverage gate" running bun run test:coverage, and a step "Unused code, complexity, duplication and security" running bun run lint:fallow follows Lint. The report job is unchanged.

These land in F1, the coverage gate, then F2, fallow, after G8: [08-tasks.md](08-tasks.md).
