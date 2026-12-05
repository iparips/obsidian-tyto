---
created: 2026-12-05
updated: 2026-12-05
---

# Eval Suite: Tasks

Build order for [design/1-index.md](design/1-index.md), in three phases. Each numbered group is one commit; leave each in the tree for Ilya to commit. Run bun run typecheck, bun run test and bun run lint at the end of every group, and bun run verify only at the end, committing its reformatting on its own. Each group's tests come from the matching file in [unit-tests/1-index.md](unit-tests/1-index.md).

## Phase 1: The Seam And The Fakes

Offline throughout. Group 1 is the only change to production code.

### 1. Pin the date

1. Make the edits listed in [3-date-seam.md](design/3-date-seam.md), appending and defaulting every new parameter.
2. Tests from [7-date-seam.md](unit-tests/7-date-seam.md). The release 3 prompt fixture stays green untouched. EngineFactory's test runs over FakeApp, so it lands in group 5.

### 2. Parse tags and frontmatter from note text

1. Add yaml and diff as devDependencies (D9).
2. InlineTagScanner and NoteMetadataParser, per [2-fakes.md](design/fakes/2-fakes.md), and the getAllTags change in the obsidian mock.
3. Tests from [2-metadata.md](unit-tests/2-metadata.md). The fixture test reads SampleVault, so it lands in group 6, skipped until evals/obsidian-tags.json exists.

### 3. Teach the fakes editors and commands

1. FakeVault's clock and parsed cache, FakeWorkspace's two methods, FakeCommandRegistry's method, per [3-interfaces.md](design/fakes/3-interfaces.md).
2. Tests from [3-fakes.md](unit-tests/3-fakes.md), except DailyNotesSettings, which comes in group 5. TagReader over parsed notes in src/search/tests. withTags callers stay green.

## Phase 2: Cases, Vault And Runner

Ends with the suite runnable. Stop before the first paid run.

### 4. Parse a case

1. EvalCase, EvalCaseParser and EvalSettings, per [5-interfaces.md](design/cases/5-interfaces.md) and [2-interfaces-runner.md](design/runner/2-interfaces-runner.md). Leave out the judge fields until group 11.
2. eval-config.ts with the runner constants. EVAL_GROUP_ORDER waits for group 10.
3. Tests from [4-case-and-vault.md](unit-tests/4-case-and-vault.md): EvalCaseParser and EvalSettings.

### 5. Load the sample vault

1. DailyNotesSettings, SampleVault and FakeApp, per [2-interfaces-runner.md](design/runner/2-interfaces-runner.md).
2. Tests from 4-case-and-vault.md and the DailyNotesSettings section of 3-fakes.md, over small in-test vaults rather than evals/vault.

### 6. Write the sample vault and the seed cases

1. evals/vault per [3-sample-vault.md](design/cases/3-sample-vault.md): about 52 notes, the template, the two skills and .obsidian/daily-notes.json. Every note is invented; never draw one from a real vault or a transcript.
2. evals/modified.yaml, one mtime per note against 2026-11-19.
3. The eight cases in their group folders, per [4-seed-cases.md](design/cases/4-seed-cases.md). Each decoy the table asks for exists.
4. .prettierignore gains evals/vault/; .gitignore gains evals/vault/.obsidian/* except daily-notes.json.
5. The seed-case tests in [4-case-and-vault.md](unit-tests/4-case-and-vault.md).

Ilya reviews the vault before it is committed.

### 7. Drive one run

1. ScriptedAnswerer, PanelRecorder, RetryingChatProvider, TrajectoryReader, RunRecord and TurnDriver, per [2-interfaces-runner.md](design/runner/2-interfaces-runner.md) and [4-interfaces.md](design/results/4-interfaces.md).
2. Tests from [5-run.md](unit-tests/5-run.md) but CaseRunner's, with a scripted ChatProvider.

### 8. Check a run

1. CheckedAssertion, RunOutcome, CaseChecker with the three section checks, VaultDiff, CaseTally and FailureReport, per [3-interfaces-checks.md](design/runner/3-interfaces-checks.md), then CaseRunner, which needs the checker and the tally.
2. Tests from [6-checks-and-report.md](unit-tests/6-checks-and-report.md), and CaseRunner's from 5-run.md.

### 9. Run the suite

1. suite.eval.ts and node-window.ts, per [2-interfaces-runner.md](design/runner/2-interfaces-runner.md). It skips without the key.
2. vite.evals.config.mts, the evals script and the eslint changes, per the table in [4-ci.md](design/4-ci.md).
3. bun run evals with no key skips every case and exits 0. bun run test still finds no .eval.ts file.

Stop here and ask Ilya before any run with a key: each one is paid for.

## Phase 3: Results, Judge And CI

### 10. Keep the results

1. SuiteRun, RunLog, ResultsJson, ResultsFolder, SuiteSummary and EVAL_GROUP_ORDER, per [4-interfaces.md](design/results/4-interfaces.md). The suite writes each case's logs as it finishes and results.json in afterAll.
2. evals/results/ joins .gitignore.
3. Tests from [8-results.md](unit-tests/8-results.md).

### 11. Judge written text

1. The judge fields on the case, JudgedQuestion, JudgeRequest, JudgePrompt, Judge and RunRecord.judged, per [3-interfaces.md](design/judge/3-interfaces.md).
2. The two judged checks join CaseChecker; judgeModel joins the run block.
3. The judge questions [4-seed-cases.md](design/cases/4-seed-cases.md) gives reflections-summary, challenges-last-month and walk-reflection. Group 6 leaves them out, since the parser rejects a judge key until this group adds it.
4. Tests from [9-judge.md](unit-tests/9-judge.md), with a scripted judge provider.

### 12. Run it from Actions

1. .github/workflows/evals.yml, per [4-ci.md](design/4-ci.md).
2. AGENTS.md's Build block gains bun run evals; docs/developer/architecture/1-overview.md's testUtils row names the eval runner.

### 13. Verify

bun run verify, then its reformatting as a separate whitespace commit.

## Left For Ilya

The checks in [4-acceptance-criteria.md](4-acceptance-criteria.md), each needing Obsidian or a key: record evals/obsidian-tags.json, confirm the editors and the daily note, set each case's threshold over ten runs, and compare the judge's verdicts with a person's.
