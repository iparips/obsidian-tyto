---
created: 2026-12-14
updated: 2026-12-15
---

# Findings Ledger

Every harness file reports/priorities.md lists on 2026-12-15, with the harness ranked as source, and where each finding goes. Of the 33 files, 21 are source and 12 are tests. 18 have a fix built here, and 15 wait wholly on a decision in [decisions/1-index.md](decisions/1-index.md). Paths are as today, before [05-folders.md](05-folders.md) moves them; ranks are the report's.

## Source

| Rank | File under src/testUtils/evals     | Findings and where each goes                                                    |
| ---- | ---------------------------------- | ------------------------------------------------------------------------------- |
| 4    | run/turn-driver.ts                 | max-params, both long methods, max-lines: RunSession (C9). Loop and depth: D5-1 |
| 9    | provider/retrying-chat-provider.ts | Untested wait: test (C2). `resolve`: C1. Loop and depth: D5-1                   |
| 13   | node-window.ts                     | 0% line coverage: D5-8                                                          |
| 15   | page/summary-markdown.ts           | Clone at 43: CaseTotals and SuiteRunLabel (C6)                                  |
| 17   | results/results-json.ts            | Both long functions: buildFailedRun (C8)                                        |
| 18   | results/run-log.ts                 | max-params and length: RunLog instance (C7)                                     |
| 23   | page/report-page.ts                | Clone at 37: C6                                                                 |
| 26   | check/checked-assertion.ts         | Both max-params: D5-2                                                           |
| 31   | run-record-builder.ts              | aRunRecord length: aTurnFrom (C10)                                              |
| 34   | case/eval-case-parser.ts           | Loop and depth: map (C11)                                                       |
| 39   | run/fake-app.ts                    | max-params: D5-7                                                                |
| 43   | case/given-parser.ts               | parse length: parseEditorText (C8)                                              |
| 47   | results/console-reporter.ts        | Untested reportCase and reportSuite: test (C2)                                  |
| 48   | results/suite-run-reader.ts        | max-params: GitFacts parameter (C5)                                             |
| 49   | spend/run-spend.ts                 | max-params: D5-3                                                                |
| 58   | check/run-outcome.ts               | max-classes-per-file: D5-4                                                      |
| 59   | vault/daily-notes-settings.ts      | max-depth: D5-6                                                                 |
| 62   | run/panel-recorder.ts              | Untested warnings subscriber: test (C2)                                         |
| 64   | results/git-state.ts               | Untested runGit default: D5-9                                                   |
| 67   | report/case-tally.ts               | CaseVerdict, Verdict suffix: CaseVerdictKind (C1)                               |
| 68   | run/case-runner.ts                 | Loop: D5-1                                                                      |

## Tests

| Rank | File under src/testUtils/evals                 | Findings and where each goes                                    |
| ---- | ---------------------------------------------- | --------------------------------------------------------------- |
| T1   | results/tests/results-folder.test.ts           | Lines 81, 246 and max-lines: helpers and split (C12). 149: D5-5 |
| T3   | run/tests/turn-driver.test.ts                  | `resolve`: C1. Lines 14 and 245: D5-5                           |
| T4   | case/tests/eval-case-parser.test.ts            | max-lines: split (C13). Line 38: D5-5                           |
| T8   | case/tests/seed-cases.test.ts                  | Line 28: D5-5                                                   |
| T9   | page/tests/summary-markdown.test.ts            | Line 52: D5-5                                                   |
| T10  | results/tests/run-log.test.ts                  | Line 40: D5-5. Call sites follow C7                             |
| T11  | check/tests/case-checker.test.ts               | Line 65: builders (C10)                                         |
| T13  | check/tests/vault-check.test.ts                | Line 23: builders (C10)                                         |
| T14  | run/tests/trajectory-reader.test.ts            | Line 10: D5-5                                                   |
| T15  | spend/tests/spend-json.test.ts                 | Line 21: D5-5                                                   |
| T16  | results/tests/given-section.test.ts            | Line 15: D5-5                                                   |
| T20  | provider/tests/account-failure-breaker.test.ts | Loop at 17: D5-1                                                |

## What Changed Since 2026-12-14

Measured as source, the harness gained six coverage findings and one file-length finding, turn-driver.ts at 123 lines. The rest of the source limits were already met: the test block held helpers to 20 lines a function, as the source block does.

Merged work cleared the rest of the old ledger with no edit here:

- Sub-spec 1's fallow config, with type-aware mode: the unused exports AssertionSection, ParsedGiven, ParsedThen and GitFacts, the unused members getKey and getAnswers, and the two unused entry files.
- Sub-spec 4's ChatProvider.complete, now four parameters: max-params in both provider wrappers.
- Sub-spec 3's StreamMedians.describeFigures, which TranscriptMetadata now calls: the clone at summary-markdown.ts 59 no longer matches. summary-markdown.ts still phrases the medians itself; no finding names it, so this build leaves it.
- Test files under D11's 240 lines: fake-app.test.ts, spend-markdown.test.ts, case-checker.test.ts and vault-check.test.ts lost their file-length findings.

Uncovered branches with no finding stay out of scope: a file at or above 80% line coverage with every function run carries no coverage finding, whatever its branch coverage.
