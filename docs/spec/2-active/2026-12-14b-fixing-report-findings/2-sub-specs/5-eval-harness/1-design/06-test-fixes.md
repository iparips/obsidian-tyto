---
created: 2026-12-14
updated: 2026-12-15
---

# Test Fixes

No assertion changes. A test's arrange, its helpers and its call sites change; what it expects does not. Paths are after the moves in [05-folders.md](05-folders.md).

## Two Builders For What A Case Expects

Four test files write a whole CaseExpectations or ToolCallExpectations literal to set one field of it, and tool-call-check.test.ts keeps its own builder for the second. Shared builders hide the null sections and empty lists the assertion ignores (find: the reader sees only the section under test).

src/testUtils/evals/eval-case-builder.ts, two functions added beside anEvalCase:

```typescript
// What a case expects with every section null, so a test sets only the one it checks.
export const aCaseExpectations = (fields: Partial<CaseExpectations> = {}): CaseExpectations

// A tool_calls section expecting nothing, so a test sets only the list it checks.
export const aToolCallExpectations = (fields: Partial<ToolCallExpectations> = {}): ToolCallExpectations
```

aToolCallExpectations is tool-call-check.test.ts's `expecting`, moved with its defaults unchanged. Builders appear in arrange only, never in an expected value.

| Test file                            | Finding today                   | New                                                                  |
| ------------------------------------ | ------------------------------- | -------------------------------------------------------------------- |
| check/tests/tool-call-check.test.ts  | none                            | Calls aToolCallExpectations; its local `expecting` goes              |
| check/tests/case-checker.test.ts     | line 65: it of 28 lines         | Both builders; the it keeps called and ending, the fields it asserts |
| check/tests/vault-check.test.ts      | line 23: checkAfter of 21 lines | aCaseExpectations({ vault }) in checkAfter                           |
| results/tests/results-folder.test.ts | line 246: it of 34 lines        | aCaseExpectations({ vault }), with the helpers below                 |

## run-record-builder.ts: The Comment Becomes A Name

aRunRecord, 21 lines, opens by picking its one turn's calls, steps, result and answers out of its fields, under a comment saying so. A private aTurnFrom(fields: Partial<RunRecord>): TurnRecord says it instead (find).

## results-folder.test.ts: Two Helpers, Then Two Files

| Part                   | Today                                                                 | New                                                                                                         |
| ---------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Reading a written file | readFileSync(join(folder.getResultsPath(), path)) at lines 93 and 278 | readUnder(folder, path), beside filesUnder (change: one place)                                              |
| The API key test       | 34 lines: stubs the key, loads the vault, drives, writes, reads       | driveRealRun(evalCase) names the run through shipped wiring, with a model replying at once (find)           |
| The file               | 257 lines, past D11's 240                                             | results-folder.test.ts: create, reportRun, reportCase                                                       |
|                        |                                                                       | results-folder-suite.test.ts (new): reportSuite's two tests                                                 |
| Shared fixtures        | In the one file                                                       | results/tests/results-folder-fixtures.ts (new): CASE, BROKEN, SUITE_RUN, filesUnder, readUnder, readResults |

Each test file keeps its own temporary root, made in beforeEach and removed in afterEach as today. The it at line 149 is long for its expected results.json alone: D5-5.

## eval-case-parser.test.ts: Split Along Its Describes

300 lines, past D11's 240 (find: malformed cases, a third of the file, get their own).

| File in case/parse/tests                 | Holds                                                         |
| ---------------------------------------- | ------------------------------------------------------------- |
| eval-case-parser.test.ts                 | parse, its several-utterances describe, parseAll              |
| eval-case-parser-malformed.test.ts (new) | parse's "when the case is malformed" describe, whole          |
| case-documents.ts (new)                  | PATH, TARGET, minimal, parsed, failureOf, withThen, withGiven |

parseAll gains one test, for a set holding a malformed file, before C11 rewrites its loop: [unit-tests/4-changed-methods.md](unit-tests/4-changed-methods.md).

## Call Sites That Follow A Source Reshape

- turn-driver.test.ts constructs TurnDriver with a SuiteRun of pluginVersion 0.5.6, commit abc1234, EVAL_MODEL and EVAL_REASONING_EFFORT. VERSION, '0.5.6, eval at abc1234', is then what RunSession builds, so its transcript assertion holds.
- results-folder-suite.test.ts's API key test passes `{ ...SUITE_RUN, model: EVAL_MODEL, reasoningEffort: EVAL_REASONING_EFFORT }`, so its engine is built with the settings it has today.
- results/tests/run-log.test.ts builds `new RunLog(SUITE_RUN, true)` in logOf, and `false` in the not-kept test.
- suite-run/tests/suite-run-reader.test.ts keeps the provider, model and effort test, passing a GitFacts. Its three git tests move to git-state.test.ts and call GitState.read with the same env and scripted git.
- turn-driver.test.ts line 178 renames the executor's `resolve` to resolveFn.

## run/tests: Room For The New Tests

turn-driver.test.ts is 225 lines as the report counts. C9's SuiteRun constant, imports and new tests would take it past 240. The new tests cover branches that now live in RunSession, so they go to run/tests/run-session.test.ts (new), still driving through TurnDriver. The sampleVault helper, TARGET, DAILY_TODAY, OTHER, VERSION and the SuiteRun move to run/tests/run-fixtures.ts (new), which both files import.

## Test Files That Stay Test Code

Tests folders under the harness, and suite.eval.ts, stay test code under test-files.mjs: the 240-line limit (D11) and the describe-skipping function rule. Only the four test files past a limit change shape here: results-folder.test.ts, eval-case-parser.test.ts, case-checker.test.ts and vault-check.test.ts. The rest keep their findings for D5-5 and D5-1.

eval-case-builder.ts and run-record-builder.ts sit outside any tests folder, so they are now source: 120 lines a file and coverage. Both are run by every test that builds a case or a record, and the two builders C10 adds take eval-case-builder.ts from 23 lines to about 40.
