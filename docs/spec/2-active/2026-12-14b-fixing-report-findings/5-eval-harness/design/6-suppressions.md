---
created: 2026-12-14
updated: 2026-12-14
---

# ESLint Suppressions For Sub-spec 6

Every ESLint suppression this sub-spec proposes, for sub-spec 6 to add when it promotes the rules. None lands in this build: the main lint does not run these rules, so a disable comment for one fails `--max-warnings 0` as an unused directive, as D13 found. A row applies only if its decision in [../3-decisions.md](../3-decisions.md) is answered keep, which each recommends.

Lines are as of 2026-12-14 and move with this build. Paths are after [3-folders.md](3-folders.md), under src/testUtils/evals.

## Source

| File                               | Line today | Rule                 | Decision | Reason for the comment                                                              |
| ---------------------------------- | ---------- | -------------------- | -------- | ----------------------------------------------------------------------------------- |
| run/case-runner.ts                 | 19         | no-restricted-syntax | D5-1     | Runs await one after another; forEach would start them together                     |
| run/turn-driver.ts                 | 75         | no-restricted-syntax | D5-1     | Utterances run in order in one session; forEach would overlap them                  |
| run/turn-driver.ts                 | 76, 79     | max-depth            | D5-1     | The loop's own steps: record a later utterance, stop after a failure                |
| provider/retrying-chat-provider.ts | 34         | no-restricted-syntax | D5-1     | Each retry waits for the one before; forEach would send them at once                |
| provider/retrying-chat-provider.ts | 35         | max-depth            | D5-1     | The retry loop's exit on a call that need not be retried                            |
| check/checked-assertion.ts         | 8, 34      | max-params           | D5-2     | An assertion's four words and its held flag; bundling two only lengthens every call |
| spend/run-spend.ts                 | 10         | max-params           | D5-3     | Private, called only by of and total, which set the six together                    |
| check/run-outcome.ts               | 1          | max-classes-per-file | D5-4     | The union and its three states read as one definition                               |
| vault/daily-notes-settings.ts      | 39         | max-depth            | D5-6     | The token check stays inside the try, which a bad format can throw in               |
| run/fake-app.ts                    | 26         | max-params           | D5-7     | The vault's parts, which its tests build one at a time                              |

If sub-spec 4 keeps ChatProvider.complete's five parameters, provider/retrying-chat-provider.ts line 26 and provider/account-failure-breaker.ts line 24 take max-params with sub-spec 4's reason for MistralProvider.

## Tests

All D5-5, rule tests/max-lines-per-function or whatever name sub-spec 6 gives the describe-skipping rule. The reason for each: the function's length is the literal it asserts or arranges, kept beside the act it belongs to.

| File                                       | Line today | Function                                                  |
| ------------------------------------------ | ---------- | --------------------------------------------------------- |
| results/tests/results-folder-suite.test.ts | 149        | stamps the finish, after the run block and each group     |
| run/tests/turn-driver.test.ts              | 14         | sampleVault helper                                        |
| run/tests/turn-driver.test.ts              | 245        | records each turn apart and the run over both             |
| case/parse/tests/eval-case-parser.test.ts  | 38         | parses every field of a complete case                     |
| page/tests/summary-markdown.test.ts        | 52         | totals the cases and gives each group a table             |
| case/tests/seed-cases.test.ts              | 28         | parse with no id repeated                                 |
| results/tests/run-log.test.ts              | 40         | lays out a failed run                                     |
| run/tests/trajectory-reader.test.ts        | 10         | lists calls across steps in history order                 |
| results/tests/given-section.test.ts        | 15         | adds every command, scripted answer, editor text and note |
| spend/tests/spend-json.test.ts             | 21         | carries median and highest per figure                     |

provider/tests/account-failure-breaker.test.ts line 12 takes no-restricted-syntax under D5-1: its helper's calls must land in order for the breaker to count them in a row.
