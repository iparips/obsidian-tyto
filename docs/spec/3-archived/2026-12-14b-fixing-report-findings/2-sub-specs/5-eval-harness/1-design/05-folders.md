---
created: 2026-12-14
updated: 2026-12-15
---

# Harness Folders

D9 splits every folder past 10 files, counting files only, with tests exempt. It named three src folders; two in the harness are past it too, and get the same treatment (find: a reader opens the folder for the half they want).

| Folder in src/testUtils/evals | Files today | After this build                                                  |
| ----------------------------- | ----------- | ----------------------------------------------------------------- |
| case                          | 12          | 4, plus parse/ with 8                                             |
| results                       | 11          | 6, with 5 moved to a new suite-run/ beside it                     |
| run                           | 9           | 10, with run-session.ts                                           |
| report                        | 6           | 7, with case-totals.ts                                            |
| page                          | 10          | 10: nothing new lands here                                        |
| check                         | 9           | 9, or 12 if D5-4 chooses the split, which then needs a sub-folder |

## case/ And case/parse/

parse/ holds what turns one case file's YAML into an EvalCase: case-field-error, case-fields, case-groups, conversation-parser, eval-case-parser, given-parser, then-parser and tool-calls-parser. case/ keeps the model and the loading: eval-case, case-files, case-selection, and tool-names, which check/tool-call-check.ts reads too.

eval-case-parser's tests move to case/parse/tests/. seed-cases and case-selection tests stay in case/tests/.

## suite-run/ Beside results/

suite-run/ says what a suite run tested and how long it took: suite-run, suite-run-reader, git-state, model-label, elapsed-time, and the new suite-run-label. results/ keeps what writes a run's outputs: case-reporter, console-reporter, results-folder, results-json, run-log and given-section.

A sibling rather than a sub-folder, since page/ and suite.eval.ts read it as much as results/ does. The tests of the moved files move with them: model-label, elapsed-time and suite-run-reader, plus the new git-state and suite-run-label tests.

eslint.config.mjs line 152 names src/testUtils/evals/results/git-state.ts in its Node override. It becomes src/testUtils/evals/suite-run/git-state.ts, or lint fails on its node:child_process import.

## Replacement Text For 3-how-a-run-works.md

docs/developer/evals/3-how-a-run-works.md goes stale in steps 2, 3 and 6 and in its folder table. Each commit edits only the part it makes true: C3 the case row; C4 the suite-run and results rows; C6 the report row; C9 the run row and the steps. Steps 2 and 3 become:

```markdown
2. TurnDriver (Evals) builds a FakeApp over the sample vault, applies the case's given (target, editor text, overlay notes, commands), and opens the target.
3. RunSession (Evals) builds the engine through EngineFactory (Wiring), the same wiring the plugin uses, with the clock pinned to the case's today. Every utterance of the case is a turn in that one session.
```

Step 6 opens "When each turn ends, the run's session records" in place of "When each turn ends, the driver records", the rest unchanged.

The Where It Lives table becomes:

```markdown
| Folder in src/testUtils/evals | Holds                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| case                          | The case format, loading and selecting case files; parse/ holds the parser         |
| vault                         | Loading evals/vault and its daily notes settings                                   |
| run                           | FakeApp, TurnDriver, RunSession, the scripted user, the panel recorder, CaseRunner |
| provider                      | The retry and account-failure wrappers                                             |
| check                         | One check per then section, and the vault diff                                     |
| report                        | The tally, the totals line, the issue line, the console summary                    |
| spend                         | Each run's and case's tokens, calls, model time, refusals and cost                 |
| suite-run                     | Which commit, model and plugin a suite run tested, and how long it took            |
| results                       | The results folder, the run log, results.json and the console reporter             |
| page                          | report.html, the page to browse a suite run by                                     |
```
