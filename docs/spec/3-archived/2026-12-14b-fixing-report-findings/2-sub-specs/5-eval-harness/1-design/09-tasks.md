---
created: 2026-12-14
updated: 2026-12-15
---

# Build Order: Eval Harness

Sub-specs 1 to 4 have merged, so the build starts from main in a worktree of its own and waits on nothing. Each commit leaves bun run test, typecheck and lint green; run bun run verify before each, and commit any prettier reformatting of untouched files on its own.

## The Build

| Commit | What                                                                                                                                                                                           | Design                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| C1     | CaseVerdict becomes CaseVerdictKind; both executors' `resolve` becomes resolveFn                                                                                                               | [04-source-fixes.md](04-source-fixes.md), Names                                                |
| C2     | The three coverage tests; the v8 ignore comments D5-8 and D5-9 settle, or the tests they settle instead                                                                                        | [unit-tests/2-coverage.md](unit-tests/2-coverage.md); [08-suppressions.md](08-suppressions.md) |
| C3     | Move eight files into case/parse/, and eval-case-parser.test.ts into case/parse/tests/; imports only; the doc's case row                                                                       | [05-folders.md](05-folders.md)                                                                 |
| C4     | Move five files and their three tests into suite-run/; eslint.config.mjs line 152; the doc's suite-run and results rows                                                                        | [05-folders.md](05-folders.md)                                                                 |
| C5     | SuiteRunReader.read takes GitFacts; the three git tests move to git-state.test.ts                                                                                                              | 04-source-fixes.md, Smaller Reshapes                                                           |
| C6     | CaseTotals and SuiteRunLabel, with their tests; ReportPage and SummaryMarkdown call them; the doc's report row                                                                                 | 04-source-fixes.md, The Run Heading And Totals Live Once                                       |
| C7     | RunLog takes its suite run and transcriptKept once; both reporters build one                                                                                                                   | 04-source-fixes.md, Smaller Reshapes                                                           |
| C8     | The errored-run results.json test, then ResultsJson's buildFailedRun; GivenParser's parseEditorText                                                                                            | 04-source-fixes.md, Smaller Reshapes                                                           |
| C9     | run-fixtures.ts and run-session.test.ts's three tests, then RunSession, and TurnDriver over a SuiteRun; suite.eval.ts and test call sites; 3-how-a-run-works.md's run row and steps 2, 3 and 6 | 04-source-fixes.md, One Run's Session Gets A Class                                             |
| C10    | aCaseExpectations and aToolCallExpectations, used by four test files; aRunRecord's aTurnFrom                                                                                                   | [06-test-fixes.md](06-test-fixes.md)                                                           |
| C11    | parseAll's malformed-file test, then map in place of the loop                                                                                                                                  | 04-source-fixes.md; unit-tests/4-changed-methods.md                                            |
| C12    | results-folder.test.ts: readUnder and driveRealRun, then the split and its fixtures file                                                                                                       | 06-test-fixes.md                                                                               |
| C13    | eval-case-parser.test.ts split, with case-documents.ts                                                                                                                                         | 06-test-fixes.md                                                                               |
| C14    | bun run report in the worktree, checked against the ledger                                                                                                                                     | [07-findings-ledger.md](07-findings-ledger.md)                                                 |

C2 goes first among the behaviour-bearing commits: its tests pin the three classes before any later commit touches them. The folder moves go next, so later commits edit files where they will stay. C12 needs C9's TurnDriver signature and C10's aCaseExpectations.

C14's report should list, for this harness, exactly the findings the ledger hands to D5-1 to D5-7, plus D5-8 and D5-9 where the user chose to leave the gap. A coverage finding still listed after C2 means a test or an ignore missed its line. Anything else is a miss to fix before handover.

## After This Build

- Sub-spec 6 applies the ESLint suppressions listed in [08-suppressions.md](08-suppressions.md), as D5-1 to D5-7's answers settle them, when it promotes the rules. This build adds no eslint-disable comment.
- The parent's acceptance check, the Evals workflow on this branch, is the end-to-end test. C9 changes how every run is driven, so the user runs it before merging. Never run the evals locally.
