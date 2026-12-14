---
created: 2026-12-14
updated: 2026-12-14
---

# Build Order: Eval Harness

Sub-spec 3 merges first. Its step 1 changes the import lines of eight harness files, for ProviderCall's move to session/transcript/models/record/provider-call.ts and the panel reducer's to session/panel-reducer/panel-reducer.ts; the list is in [../3-session/7-tasks.md](../3-session/7-tasks.md) step 1. This build takes those lines from the merge and makes no such edit itself. None of the eight is a file C2 or C3 moves.

The build starts from main once sub-specs 1 and 3 have merged, in a worktree of its own. If it must start before sub-spec 3 merges, everything but C13 still lands, and the eight files' import lines are settled in the merge. Each commit leaves bun run test, typecheck and lint green; run bun run verify before each, and commit any prettier reformatting of untouched files on its own.

## The Build

| Commit | What                                                                                                                                                                                           | Design                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| C1     | Drop the exports of AssertionSection, ParsedGiven and ParsedThen; CaseVerdict becomes CaseVerdictKind, unexported; both executors' `resolve` becomes resolveFn                                 | [design/2-source-fixes.md](design/2-source-fixes.md), Unused Exports And Names |
| C2     | Move eight files into case/parse/, and eval-case-parser.test.ts into case/parse/tests/; imports only                                                                                           | [design/3-folders.md](design/3-folders.md)                                     |
| C3     | Move five files and their three tests into suite-run/; eslint.config.mjs line 145; 3-how-a-run-works.md's case, suite-run and results rows                                                     | [design/3-folders.md](design/3-folders.md)                                     |
| C4     | SuiteRunReader.read takes GitFacts; the three git tests move to git-state.test.ts                                                                                                              | 2-source-fixes.md, Smaller Reshapes                                            |
| C5     | CaseTotals and SuiteRunLabel, with their tests; ReportPage and SummaryMarkdown call them; the doc's report row                                                                                 | 2-source-fixes.md, The Run Heading And Totals Live Once                        |
| C6     | RunLog takes its suite run and transcriptKept once; both reporters build one                                                                                                                   | 2-source-fixes.md, Smaller Reshapes                                            |
| C7     | The errored-run results.json test, then ResultsJson's buildFailedRun; GivenParser's parseEditorText                                                                                            | 2-source-fixes.md, Smaller Reshapes                                            |
| C8     | aCaseExpectations and aToolCallExpectations, used by four test files; aRunRecord's aTurnFrom                                                                                                   | [design/4-test-fixes.md](design/4-test-fixes.md)                               |
| C9     | parseAll's malformed-file test, then map in place of the loop                                                                                                                                  | 2-source-fixes.md; [6-unit-tests.md](6-unit-tests.md)                          |
| C10    | run-fixtures.ts and run-session.test.ts's three tests, then RunSession, and TurnDriver over a SuiteRun; suite.eval.ts and test call sites; 3-how-a-run-works.md's run row and steps 2, 3 and 6 | 2-source-fixes.md, One Run's Session Gets A Class                              |
| C11    | results-folder.test.ts: readUnder and driveRealRun, then the split and its fixtures file                                                                                                       | 4-test-fixes.md                                                                |
| C12    | eval-case-parser.test.ts split, with case-documents.ts                                                                                                                                         | 4-test-fixes.md                                                                |
| C14    | bun run report in the worktree; fallow suppressions for getKey and getAnswers if still reported                                                                                                | [design/5-findings-ledger.md](design/5-findings-ledger.md)                     |

C11 needs C8's aCaseExpectations and C10's TurnDriver signature. The folder moves go first so later commits edit files where they will stay. C13 is numbered for the clone it clears, not its place: it lands last.

C14's report should list, for this harness, exactly the findings the ledger hands to D5-1 to D5-7, sub-spec 4 and C13. Anything else is a miss to fix before handover.

## The Commit That Needs Sub-spec 3

C13 removes the clone at summary-markdown.ts 59 to 67. It lands once sub-spec 3 has merged a public phrasing of stream medians, StreamMedians.describeFigures, as sub-spec 3's design adds it. describeStreamTimes calls that, keeps its "Over N calls" sentence, and drops its Seconds and TokenRate imports.

With sub-spec 3 merged first, C13 lands after C14 like any other commit. If this build started before it and finishes first, it stops after C14 and hands over with C13 open, a one-file commit on its own branch. summary-markdown.test.ts's stream tests are its check.

## After This Build

- Sub-spec 6 applies the ESLint suppressions listed in [design/6-suppressions.md](design/6-suppressions.md), as D5-1 to D5-7's answers settle them, when it promotes the rules. This build adds no eslint-disable comment.
- If sub-spec 4 reshaped ChatProvider.complete, its merge edits both provider wrappers; resolve that by hand against C1's resolveFn rename.
- The parent's acceptance check, the Evals workflow on this branch, is the end-to-end test. Never run the evals locally.
