---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions: Eval Harness

Requirements decisions are the parent's, D1 to D17. Each decision here asks whether a finding is reshaped or suppressed with a reason. None blocks the build: a suppression is an ESLint comment, and those land with sub-spec 6's promotion of the rules, never in this build, since the main lint fails a disable comment for a rule it does not run. Sub-spec 6 applies whatever each answer is.

## Design

### Decisions

### D5-1: Are the four sequential-await loops kept? [open]

A for loop that awaits each step finishes one before starting the next. map and forEach start every step at once, so the loop rule's fix is not theirs to make. The loops: CaseRunner.runCase's runs, TurnDriver.driveTurns' utterances, RetryingChatProvider.complete's retries, and a test helper in account-failure-breaker.test.ts.

Scenario: a case with five runs, read by someone checking the runs never compete for the rate limit.

- Keep and suppress: the loop reads as one run after another, with a comment saying forEach would start them together. The ifs inside the driver's and the retry's loops take a max-depth suppression too.
- Recurse: runCase calls a private runFrom(run) that awaits one run and calls itself for the next; no loop, no depth.

| Option        | Cost                                                                   |
| ------------- | ---------------------------------------------------------------------- |
| Keep          | Seven suppression comments                                             |
| Recurse       | Four recursions where a reader expects a loop; no gain to find or change |

Recommend keeping them: the loop is the plainest statement of one after another.

### D5-2: Does CheckedAssertion keep its five parameters? [open]

CheckedAssertion is one assertion a check made: section, assertion, expected, actual, and whether it held. Its constructor and its `of` factory take all five.

Scenario: a check records `CheckedAssertion.of(held, 'vault', 'note.equals', expected, text)`.

- Keep and suppress: the 55 call sites stay as they read.
- Bundle section and assertion into an AssertionName: the call becomes `of(held, AssertionName.of('vault', 'note.equals'), expected, text)`, and the `section.assertion` label printed in four files moves into the name.

| Option | Cost                                                                     |
| ------ | ------------------------------------------------------------------------ |
| Keep   | Two suppression comments                                                 |
| Bundle | 55 call sites, most in tests, each longer; a new file in check/          |

Recommend keeping: the label is the only gain, and no finding names it.

### D5-3: Does RunSpend keep its six-field constructor? [open]

RunSpend is one run's tokens, calls, model time and refusals. Its private constructor is called only by its two named factories, of and total, which set all six together.

- Keep and suppress: the constructor stays private, behind its two factories.
- Bundle tokens with the count of calls carrying no usage: readers of `tokens` in case-spend.ts, spend-json.ts and spend-markdown.ts reach through a new value.

| Option | Cost                                               |
| ------ | -------------------------------------------------- |
| Keep   | One suppression comment                            |
| Bundle | A new value, and every reader of tokens changes    |

Recommend keeping: the named factories already guard the order max-params worries about.

### D5-4: Do RunPassed, RunFailed and RunErrored stay in one file? [open]

check/run-outcome.ts holds the RunOutcome union and its three states, 23 lines. Sub-spec 4's design keeps its own union files whole, suppressed with a reason, and sub-spec 2 meets the same question in TargetResolution, so one answer should serve all three.

- Keep and suppress: a reader sees the union and its states at once.
- Split into four files: 23 importers change, and check/ passes 10 files, so it gains a sub-folder too.

| Option | Cost                                                          |
| ------ | ------------------------------------------------------------- |
| Keep   | One suppression comment                                       |
| Split  | Four files and a folder for 23 lines, with no reader gain     |

Recommend keeping.

### D5-5: Are functions long only for a literal they hold kept? [open]

Ten functions in nine test files pass 20 lines because of the data in them: an expected whole shape, or a case document as input. results-folder.test.ts's results.json test is 94 lines, nearly all expected value. The list is in design/5-findings-ledger.md under D5-5.

Scenario: someone reads the results.json test to see what a failed case writes.

- Keep and suppress: the expected shape sits under the act that produced it.
- Hoist: the literal becomes a named constant above the describe; the it is six lines, and the reader scrolls up to compare.

| Option | Cost                                             |
| ------ | ------------------------------------------------ |
| Keep   | Ten suppression comments                         |
| Hoist  | Expected values separated from their assertions  |

Recommend keeping: hoisting moves lines to meet the count.

### D5-6: Does DailyNotesSettings.parse keep its check inside the try? [open]

parse's try covers reading the JSON and splitting its format into tokens. An unmapped token fails from an if inside the try, which max-depth counts as nested.

- Keep and suppress: one function says what fails and how.
- Extract a build(file) the try calls once: depth 1, and a function always called from one place.

| Option  | Cost                                   |
| ------- | -------------------------------------- |
| Keep    | One suppression comment                |
| Extract | A function called once, from one place |

Recommend keeping: the requirements name such a split as no fix.

### D5-7: Does FakeApp.forCase keep its five parameters? [open]

forCase takes the notes, the case, the clock, the daily notes settings and the config files. TurnDriver reads three of them off the SampleVault.

- Keep and suppress: fake-app.test.ts's two calls and engine-factory.test.ts's one pass each part as a literal.
- Take the SampleVault: TurnDriver passes one value, and those three test setups build a SampleVault from files and a modified-times source.

| Option        | Cost                                                  |
| ------------- | ----------------------------------------------------- |
| Keep          | One suppression comment                               |
| SampleVault   | Three test setups grow, one in wiring, to save one call site |

Recommend keeping.

### Assumptions

- Sub-spec 4 reshapes ChatProvider.complete's five parameters for MistralProvider, and both harness wrappers follow. If it suppresses instead, sub-spec 6 suppresses the wrappers alike.
