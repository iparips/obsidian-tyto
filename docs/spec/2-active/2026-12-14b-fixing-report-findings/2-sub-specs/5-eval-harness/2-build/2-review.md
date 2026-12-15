---
created: 2026-12-15
updated: 2026-12-15
---

# Build Review: Sub-spec 5, Eval Harness

The build's self-review, then where the build departed from the design and why. 1-design/10-review.md is at its 120-line limit, so build notes start here.

## Build Review

2026-12-15. Verdict: no findings needing a fix. Ready for a PR once the Evals workflow has run on this branch. Coverage is in [test-coverage/1-index.md](test-coverage/1-index.md).

No findings: every departure from the design is a build note below, written back into the design files it touched.

### Checks

| Check             | Result                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass, with six departures recorded as Bld-1 to Bld-6; D5-8 and D5-9 taken by default as ignore; D5-1 to D5-7 left open, nothing built for them |
| Unrequested edits | Pass: the rest of the diff is import paths from the moves, prettier's rewrap of one import in then-parser.ts and its re-pad of the doc's table |
| New branch tests  | Pass: every new branch has a test, but for two the design accepted: Bld-2's followOpens branch and Bld-3's unreachable empty provider call     |
| Leftovers         | Pass: no TODO, debug logging, local path or story number in the diff; no eslint-disable comment                                                |
| Report            | Pass: bun run report lists, for the harness, only the findings the ledger hands to D5-1 to D5-7                                                |

### Open questions

- The parent's "The evals still run" has not run. C9 changes how every run is driven, so the Evals workflow needs a run on this branch before merging; the user starts it.

### Pre-existing

- results/results-json.ts: buildGroup counts verdicts by a plain string where CaseVerdictKind now names them.

## Build Notes

### Bld-1: A non-markdown open unbinds only from the next turn

The design's outline said the next request names no note. Within the turn, the bound note stays put: the second request of the same turn still carries the note. The test sends a second utterance and checks that turn's first request.

### Bld-2: The non-markdown test does not pin followOpens alone

RunSession.followOpens (Evals) unbinds on a non-markdown file-open. TargetNoteMover (Engine) does the same for a run_command that opens one, and it runs after the file-open event. Both mutations tried, passing the path through and dropping followOpens, left every test green. The test pins what a run does, not which of the two does it. A FakeApp file-open outside a command would be needed to reach followOpens alone, and nothing in a run raises one.

### Bld-3: No driven run records a step without a provider call

ModelService (Engine) calls TranscriptRepository.recordCallEnded (Session) once complete returns, whatever it returned. Every step a run records therefore carries a provider call, and the empty arm of buildRecord's providerCalls filter is unreachable from a driven run. No test was written for it.

### Bld-4: RunSession's constructor came to 22 lines

With the design's shape it passed the 20-line function limit. Two moves brought it to 20, each naming something the code already had:

- describePluginRow names the transcript's Plugin row, which the design already had RunSession build.
- buildEngine calls followOpens, since following opens is part of how the plugin wires an engine.

### Bld-5: driveRealRun stubs its own model

With the design's driveRealRun(evalCase, complete), the API key test stayed at 23 lines. The stub's reply is something the assertion ignores, so the helper now builds it and takes the case alone. readResults moved to the fixtures file with readUnder, since both test files read results.json.

### Bld-6: buildFailedRun came to 22 lines

C14's report flagged it. A private buildCause now names the rule the conditional spread held: an errored run gives its reason, a failed run the assertions it broke. Both branches already had a test.

## The Report Against The Ledger

bun run report at C14, after Bld-6, lists for the harness only the findings the ledger hands to D5-1 to D5-7:

- Source: eight files, every finding under D5-1, D5-2, D5-3, D5-4, D5-6 or D5-7.
- Tests: ten D5-5 functions and account-failure-breaker.test.ts's D5-1 loop.
- No coverage finding: node-window.ts leaves the coverage report, and runGit's line is ignored.
- No fallow finding: no clone, unused export or unused file under the harness.

1-design/08-suppressions.md carries the lines as the build left them.
