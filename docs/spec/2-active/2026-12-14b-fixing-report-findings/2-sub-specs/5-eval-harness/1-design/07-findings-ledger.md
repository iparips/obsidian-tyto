---
created: 2026-12-14
updated: 2026-12-14
---

# Findings Ledger

Every harness file reports/priorities.md listed on 2026-12-14, by its rank, and where each finding goes. Of the 37: 19 have a fix built here, 4 are cleared by sub-spec 1 with no edit, and 14 wait wholly on a decision or another sub-spec. Paths are as today, before [05-folders.md](05-folders.md) moves them.

| Rank | File under src/testUtils/evals                 | Findings and where each goes                                                          |
| ---- | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| T4   | run/turn-driver.ts                             | max-params, both long methods: RunSession (C10). Loop and depth: D5-1. max-lines: D11 |
| T7   | results/tests/results-folder.test.ts           | Lines 81, 246 and max-lines: helpers and split (C11). Line 149: D5-5                  |
| T9   | page/summary-markdown.ts                       | Clone at 43: C5. Clone at 59: C13, after sub-spec 3                                   |
| T14  | run/tests/turn-driver.test.ts                  | `resolve`: C1. Lines 14, 245: D5-5. max-lines: D11                                    |
| T27  | check/checked-assertion.ts                     | Both max-params: D5-2. AssertionSection: C1. getKey: type-aware fallow, else C14      |
| T28  | provider/retrying-chat-provider.ts             | `resolve`: C1. max-params: sub-spec 4. Loop and depth: D5-1                           |
| T36  | case/tests/eval-case-parser.test.ts            | max-lines: split (C12). Line 38: D5-5                                                 |
| T37  | page/tests/summary-markdown.test.ts            | Line 52: D5-5. max-lines: D11                                                         |
| T38  | results/results-json.ts                        | Both long functions: buildFailedRun (C7)                                              |
| T39  | results/run-log.ts                             | max-params and length: RunLog instance (C6)                                           |
| T42  | check/tests/case-checker.test.ts               | Line 65: builders (C8). max-lines: D11                                                |
| T43  | page/report-page.ts                            | Clone: C5                                                                             |
| T48  | check/tests/vault-check.test.ts                | Line 23: builders (C8). max-lines: D11                                                |
| T63  | case/given-parser.ts                           | parse length: parseEditorText (C7). ParsedGiven: C1                                   |
| T64  | case/tests/seed-cases.test.ts                  | Line 28: D5-5                                                                         |
| T68  | run-record-builder.ts                          | aRunRecord length: aTurnFrom (C8)                                                     |
| T71  | case/eval-case-parser.ts                       | Loop and depth: map (C9)                                                              |
| T72  | results/tests/run-log.test.ts                  | Line 40: D5-5. Call sites follow C6                                                   |
| T78  | run/tests/fake-app.test.ts                     | max-lines: D11, no edit                                                               |
| T82  | provider/account-failure-breaker.ts            | max-params: sub-spec 4                                                                |
| T83  | run/fake-app.ts                                | max-params: D5-7                                                                      |
| T89  | page/tests/spend-markdown.test.ts              | max-lines: D11, no edit                                                               |
| T90  | results/suite-run-reader.ts                    | max-params: GitFacts parameter (C4)                                                   |
| T91  | run/tests/trajectory-reader.test.ts            | Line 10: D5-5                                                                         |
| T96  | check/run-outcome.ts                           | max-classes-per-file: D5-4                                                            |
| T97  | results/tests/given-section.test.ts            | Line 15: D5-5                                                                         |
| T98  | spend/run-spend.ts                             | max-params: D5-3                                                                      |
| T99  | spend/tests/spend-json.test.ts                 | Line 21: D5-5                                                                         |
| T100 | vault/daily-notes-settings.ts                  | max-depth: D5-6                                                                       |
| T104 | report/case-tally.ts                           | CaseVerdict, naming and unused: C1                                                    |
| T105 | run/panel-recorder.ts                          | getAnswers: type-aware fallow or RunSession's typed field, else C14                   |
| T106 | suite.eval.ts                                  | Unused file: sub-spec 1 (D15)                                                         |
| T108 | case/then-parser.ts                            | ParsedThen: C1                                                                        |
| T109 | node-window.ts                                 | Unused file: sub-spec 1 (D15)                                                         |
| T110 | results/git-state.ts                           | GitFacts: used by C4                                                                  |
| T112 | provider/tests/account-failure-breaker.test.ts | Loop: D5-1                                                                            |
| T113 | run/case-runner.ts                             | Loop: D5-1                                                                            |

## Two Members fallow Misreads

CheckedAssertion.getKey is called in report/case-tally.ts:87, and PanelRecorder.getAnswers in run/turn-driver.ts:60 and 91. Both callers reach the object through an inferred type, which fallow's syntactic pass cannot follow. If sub-spec 1's type-aware mode still reports either, C14 suppresses it with a fallow comment naming its caller; a fallow comment, unlike an ESLint one, is safe before sub-spec 6.
