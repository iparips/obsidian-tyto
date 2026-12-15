---
created: 2026-12-14
updated: 2026-12-15
---

# Design: Eval Harness

Clears the findings in the 33 harness files reports/priorities.md lists on 2026-12-15, with the harness measured as source since 2026-12-15-report-scope-and-severity: 21 source files and 12 test files. Every fix is a refactor or a new test: no assertion changes, and the Evals workflow's cases run as before.

- [04-source-fixes.md](04-source-fixes.md) - each reshaped harness file, today and new, and the new interfaces
- [05-folders.md](05-folders.md) - the two folders past 10 files, split per D9, and the doc they make stale
- [06-test-fixes.md](06-test-fixes.md) - each reshaped test file, the new test builders, and the two test splits
- [07-findings-ledger.md](07-findings-ledger.md) - every one of the 33 files and where each finding goes
- [08-suppressions.md](08-suppressions.md) - the ESLint suppressions handed to sub-spec 6, and the coverage ignores this build adds
- [09-tasks.md](09-tasks.md) - the build order, from main as it stands
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, method by method
- [decisions/1-index.md](decisions/1-index.md) - D5-1 to D5-9, each a finding to reshape, test or suppress

## How A Fix Is Judged

The parent's 1-requirements/2-requirements.md sets the test: a fix is built only where a reader finds a behaviour faster, a likely change touches fewer places, or a test reaches a branch it could not. Every row in 04-source-fixes.md and 06-test-fixes.md names which of the three it meets, as find, change or reach.

An extraction counts as find when it names a rule or a shape the code already had: parseEditorText names the rule that editor text needs a target, buildFailedRun the failed-run entry of results.json. Cutting a sequence into the parts it already runs in order names nothing, and is no fix even when each part is called once: D5-6 is that case.

A finding that only a line-moving fix would clear goes to [decisions/2-suppressions.md](decisions/2-suppressions.md) as a proposed suppression. None of those is built in this sub-spec. ESLint suppressions land in sub-spec 6, per the D13 precedent: the main lint does not run the report rules, and ESLint 9 counts a disable comment for a rule that never fired as an unused directive, which `--max-warnings 0` fails.

## Coverage Gaps

The harness gained six coverage findings in five files. Each is closed by a unit test where a unit test can reach the code and assert something a reader would want held. Code reached only by the evals goes to the user.

| File under src/testUtils/evals     | Uncovered                                    | Reached by                                            | Goes to        |
| ---------------------------------- | -------------------------------------------- | ----------------------------------------------------- | -------------- |
| provider/retrying-chat-provider.ts | wait, the default back-off on a real timer   | The evals in CI; a unit test with fake timers         | Unit test (C2) |
| results/console-reporter.ts        | reportCase and reportSuite, which do nothing | A single-case eval run; a unit test directly          | Unit test (C2) |
| run/panel-recorder.ts              | The warnings subscriber at line 91           | A turn running low; a unit test through the publisher | Unit test (C2) |
| node-window.ts                     | Its one line, which gives Node a window      | Only vite.evals.config.mts, as its setup file         | D5-8           |
| results/git-state.ts               | runGit, the default that shells out to git   | Only an eval run on a laptop: Actions sets GITHUB_SHA | D5-9           |

Each test asserts the behaviour its class states. The wait test proves the default really waits each delay before the retry. The console-reporter test proves a trial run prints only failed runs, as the class comment says. The panel-recorder test proves a running-low warning lands in the record as the panel shows it. [unit-tests/2-coverage.md](unit-tests/2-coverage.md) has the outlines, and [decisions/3-coverage.md](decisions/3-coverage.md) the two gaps left to the user.

A v8 ignore comment, unlike an ESLint disable comment, is safe before sub-spec 6, so whatever D5-8 and D5-9 settle lands in this build. Sub-spec 3 set the precedent with two placeholder refs.

## What Other Sub-specs Changed Here

Sub-specs 1 to 4 have merged into main, so this build starts from main with nothing to wait on.

| Sub-spec | What landed in the harness                                                        | Effect on this design                                                       |
| -------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 1        | The fallow config: eval entry files, type-aware mode                              | Cleared the unused exports, members and files                               |
| 2, 3     | Moved files under engine/turn and session, imports through each package's index   | run/ imports EngineFactory, SessionRepository and Transcript from the index |
| 3        | StreamMedians.describeFigures, which TranscriptMetadata calls                     | The second summary-markdown.ts clone no longer matches; nothing to build    |
| 4        | ChatProvider.complete with four parameters                                        | Cleared max-params in both provider wrappers                                |
| 6        | The ESLint suppressions this sub-spec proposes, applied with the rules' promotion | The harness reaches zero only once sub-spec 6 lands                         |

## Out Of Scope

- The eval case files under evals/ and the Evals workflow.
- summary-markdown.ts's own phrasing of the stream medians, which StreamMedians.describeFigures now duplicates: no finding names it.
- Uncovered branches in files with no coverage finding, such as case/case-fields.ts.
- The unwrap-or-throw pattern repeated across 15 test files: most carry no finding.

## References

- reports/priorities.md, generated 2026-12-15: source ranks 4 to 68 and test ranks T1 to T20, as listed in 07-findings-ledger.md
- reports/coverage/coverage-final.json - the uncovered lines and functions behind the coverage findings
- test-files.mjs - the globs that make the harness source: tests folders and *.eval.ts stay test code
- eslint.config.mjs:146-157 - the Node override naming src/testUtils/evals/results/git-state.ts
- vite.evals.config.mts:16 and 19 - the eval glob, and node-window.ts as setup file
- docs/developer/evals/3-how-a-run-works.md:7-13 and 46-60 - the run steps and the folder table
