---
created: 2026-12-14
updated: 2026-12-14
---

# Design Review: Sub-spec 5, Eval Harness

## Design Review

2026-12-14. The reviewer's verdict: not ready, on the unit-test plan, the new interfaces and one reference. All nine findings are fixed; the stage is ready, with D5-1 to D5-7 open for the user and non-blocking.

### Des-1: Two coverage claims in the unit-test plan were false [fixed]

v8 coverage showed results-json.ts:67, the errored entry, never run, and three TurnDriver branches untaken: a non-markdown open (turn-driver.ts:134), no target (107), a step without a provider call (65).

Fixed: 1-design/09-unit-tests.md adds a results-json test to C7 and three run-session tests to C10, and tests the fourth branch only if a driven run can reach it.

### Des-2: The StreamMedians method disagreed with sub-spec 3's draft [fixed]

This design named describe(); 2-sub-specs/3-session/1-design/02-design.md:41 names describeFigures, and its 03-folders.md:33 keeps the file at transcript/models.

Fixed: 04-source-fixes.md, 1-design/09-unit-tests.md and 1-design/10-tasks.md call describeFigures at the current path.

### Des-3: New interfaces left gaps a builder would stall on [fixed]

runTimeoutMs's default, driveTurns' parameter type, the private helpers' signatures, and which SuiteRun the API key test passes were unstated.

Fixed: 04-source-fixes.md states each; 06-test-fixes.md gives the API key test EVAL_MODEL and EVAL_REASONING_EFFORT over the shared fixture.

### Des-4: turn-driver.test.ts would pass 240 lines in C10 [fixed]

At 224 lines, a SuiteRun constant, imports and new tests take it over D11's limit.

Fixed: the new tests go to run-session.test.ts, with shared setup in run-fixtures.ts, per 06-test-fixes.md.

### Des-5: Single-call extractions were built while D5-6's was refused [fixed]

parseEditorText, buildFailedRun, aTurnFrom, driveRealRun and buildEngine are each called once, as D5-6's build(file) would be.

Fixed: 1-design/03-design.md states the line drawn: an extraction that names a rule or a shape counts as find; cutting a sequence into its own parts does not, which is D5-6. The user may still disagree with where it falls.

### Des-6: The vite.evals.config.mts reference had drifted [fixed]

setupFiles is at line 19, not within 15 to 17. Fixed: the reference cites lines 16 and 19.

### Des-7: A table row in 1-design/03-design.md was lost [fixed]

The sub-spec 1 row and the sub-spec 2 and 3 row shared one line. Fixed: split back into two rows.

### Des-8: D5-7 and D5-3 misstated their evidence [fixed]

FakeApp.forCase has two calls in fake-app.test.ts and one in src/wiring/tests/engine-factory.test.ts:30, not six; case-spend.ts also reads tokens. Fixed in both decisions.

### Des-9: Folder count and doc staging [fixed]

05-folders.md said six files move to suite-run/; five do. C3 also wrote doc rows naming code that lands in C5 and C10, and step 6 went stale. Fixed: the count, a per-commit split of the doc edits, and step 6's replacement text.

## Notes On The Parent Spec

Written here, since this session does not edit the parent's files.

- D9 lists three src folders past 10 files. The harness has two more, case/ with 12 and results/ with 11. This design splits them under D9's rule.
- 2-sub-specs/3-session/index.md promises TranscriptMetadata's streamMedians through session's index. That shape takes a TranscriptSource the harness lacks; sub-spec 3's design already chose StreamMedians.describeFigures instead.
- 2-sub-specs/6-wiring-and-gate/index.md owns only D13's naming suppressions. Every ESLint suppression sub-specs 2 to 5 propose must land there too, for D13's reason; this sub-spec's are in 1-design/08-suppressions.md.
- Sub-spec 4 owns ChatProvider.complete. If it reshapes the parameters, its build edits both harness provider wrappers, a file pair this sub-spec also edits.
- 2-sub-specs/5-eval-harness/index.md said this sub-spec shares almost no files with 2 to 4. It shares run/ with 2, 3 and 6 at import paths and construction sites, and provider/ with 4.
