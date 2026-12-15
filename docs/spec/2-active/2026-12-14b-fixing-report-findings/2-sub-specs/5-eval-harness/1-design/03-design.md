---
created: 2026-12-14
updated: 2026-12-14
---

# Design: Eval Harness

Clears the findings in the 37 harness files reports/priorities.md lists, by fixing what genuinely reads or changes better and handing the rest on as proposed suppressions. Every fix is a refactor: no assertion changes, and the Evals workflow's cases run as before.

- [04-source-fixes.md](04-source-fixes.md) - each reshaped harness file, today and new, and the new interfaces
- [05-folders.md](05-folders.md) - the two folders past 10 files, split per D9, and the doc they make stale
- [06-test-fixes.md](06-test-fixes.md) - each reshaped test file, the new test builders, and the two test splits
- [07-findings-ledger.md](07-findings-ledger.md) - every one of the 37 files and where each finding goes
- [08-suppressions.md](08-suppressions.md) - the ESLint suppressions handed to sub-spec 6, by file, line and rule
- [09-unit-tests.md](09-unit-tests.md) - the unit-test plan, method by method
- [10-tasks.md](10-tasks.md) - the build order, after sub-specs 1 and 3 merge

## How A Fix Is Judged

The parent's 1-requirements/2-requirements.md sets the test: a fix is built only where a reader finds a behaviour faster, a likely change touches fewer places, or a test reaches a branch it could not. Every row in 04-source-fixes.md and 06-test-fixes.md names which of the three it meets, as find, change or reach.

An extraction counts as find when it names a rule or a shape the code already had: parseEditorText names the rule that editor text needs a target, buildFailedRun the failed-run entry of results.json. Cutting a sequence into the parts it already runs in order names nothing, and is no fix even when each part is called once: D5-6 is that case.

A finding that only a line-moving fix would clear goes to [11-decisions.md](11-decisions.md) as a proposed suppression, D5-1 to D5-7. None of those is built in this sub-spec. ESLint suppressions land in sub-spec 6, per the D13 precedent: the main lint does not run the report rules, and ESLint 9 counts a disable comment for a rule that never fired as an unused directive, which `--max-warnings 0` fails.

## What Other Sub-specs Change Here

| Sub-spec | What lands in the harness                                                                             | Effect on this build                                                                    |
| -------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1        | The 240-line test limit over src/testUtils, type-aware fallow, the eval entry files (D15)             | Clears 9 findings with no edit here; the build starts after it                          |
| 2, 3     | Moved files under engine/turn and session/transcript, reshaped constructors                           | Import paths and construction sites in run/ change under them                           |
| 3        | StreamMedians.describeFigures, and import lines in eight files for ProviderCall and the panel reducer | Merges first; C13 calls describeFigures, and the build takes the import lines from main |
| 4        | ChatProvider.complete's parameters, if it reshapes them for MistralProvider                           | Clears max-params in both provider wrappers                                             |
| 6        | The ESLint suppressions this sub-spec proposes, applied with the rules' promotion                     | The harness reaches zero only once sub-spec 6 lands                                     |

The parent's 2-sub-specs/3-session/index.md promises TranscriptMetadata's streamMedians through session's index. That shape does not fit: the method takes a TranscriptSource the harness has none of, and returns comma-led text. Sub-spec 3's design instead adds StreamMedians.describeFigures at the model's current path, which is what C13 calls.

## Out Of Scope

- The eval case files under evals/ and the Evals workflow.
- The unwrap-or-throw pattern repeated across 15 test files: most carry no finding, and src/testUtils outside evals is sub-spec 1's.
- The `${section}.${assertion}` label printed in four files: no finding names it, so it changes only if D5-2 picks the reshape.

## References

- reports/priorities.md, generated 2026-12-14: T4, T7, T9, T14, T27, T28, T36 to T39, T42, T43, T48, T63, T64, T68, T71, T72, T78, T82, T83, T89 to T91, T96 to T100, T104 to T106, T108 to T110, T112, T113
- eslint.report.config.mjs:46 - the TESTS glob, which puts all of src/testUtils under the test block
- eslint.config.mjs:140-146 - the Node override naming src/testUtils/evals/results/git-state.ts
- vite.evals.config.mts:16 and 19 - the eval glob, and node-window.ts as setup file
- docs/developer/evals/3-how-a-run-works.md:7-13 and 46-60 - the run steps and the folder table
