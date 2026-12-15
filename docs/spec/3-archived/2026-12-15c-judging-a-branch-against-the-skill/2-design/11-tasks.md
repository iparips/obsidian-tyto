---
created: 2026-12-15
updated: 2026-12-15
---

# Build Order

Four commits, after the library's seven have landed, each leaving bun run test, lint and typecheck green. Line numbers are today's, read on 2026-12-15 in scripts/report.mjs and scripts/report-page; the library's commit 1 moves both under scripts/code-health-report, and its later commits shift the lines. Find each site by the code quoted, not the number.

## 1. Narrow The Report To A Change Set

- RunArguments and ChangeSet, with runner/tests/run-arguments.test.mjs and change-set.test.mjs.
- ScopeFiles.isInScope, which the library's build already factored out of list, gains the check that a path sits under sourceRoot, since a changed path does not come from the walk; and list's onlyPaths.
- ReportInputs.read at report-inputs.mjs:25-42 takes changeSet, narrows the scope, and returns changeSet's summary; ReportPageWriter.write at report-page-writer.mjs:11-12 passes it on.
- PageData.build at page-data.mjs:14-23 carries changeSet; PrioritiesMarkdown.render at priorities-markdown.mjs:21-30 calls describeChangeSet after the generated line; Toolbar.createStatus at page/toolbar.mjs:72-81 writes the clause.
- The bin: RunArguments.parse in place of the library's --doctor check; resolveMergeBase and read after the setup check and before the rmSync at report.mjs:22; changeSet into the report-page step's write call at report.mjs:91-98; printSummary at report.mjs:193-216 writes the change-set line after the churn windows.
- Tests per [unit-tests/2-arguments-and-change-set.md](unit-tests/2-arguments-and-change-set.md) and the change-set cases in [unit-tests/7-report-page.md](unit-tests/7-report-page.md) and [unit-tests/8-priorities-and-page.md](unit-tests/8-priorities-and-page.md).

## 2. Show Coding Guidelines Compliance From judge/findings.json

- The compliance entry in CATEGORIES after eslint at categories.mjs:64-73.
- FileFindings.fromJudge after fromEslint at file-findings.mjs:80-91.
- ReportInputs: compliance joins INPUT_FILES and INPUT_STEPS at report-inputs.mjs:5-20 as `judge/findings.json` and `judge`.
- PageData: compliance joins FIXED at page-data.mjs:9 and collectSources at :26-42; build carries judge; a skipped file's compliance cell is notInScope with its reason.
- DetailsPane.createCategory shows a notInScope cell's note at page/details-pane.mjs:57-58.
- PrioritiesMarkdown.describeCompliance, appended after the parts at priorities-markdown.mjs:29; Toolbar.createStatus's judge clause.
- No step writes the file yet, so the judge's status is missing and Coding Guidelines Compliance shows as not run. Tests per the compliance cases in [unit-tests/7-report-page.md](unit-tests/7-report-page.md) and [unit-tests/8-priorities-and-page.md](unit-tests/8-priorities-and-page.md).

## 3. Judge The Change Set

- judge/: Rubric, JudgePrompt, ClaudeCallOutcomes, ClaudeCaller, JudgeFindings, BranchJudge and JudgeLog, each with its test in judge/tests per unit-tests [4](unit-tests/4-rubric-and-prompt.md), [5](unit-tests/5-caller-and-screen.md) and [6](unit-tests/6-branch-judge.md). package.json's files gains judge.
- ReportConfig: the three settings, the judge switch and their problems, tested per [unit-tests/3-config-and-setup.md](unit-tests/3-config-and-setup.md) with StepOutcomes and ReportDoctor.
- StepOutcomes.switchedOff takes its note.
- ToolPaths.resolve finds claude through findOnPath; SetupFacts reads its version and the rubric folder; ReportDoctor maps the judge switch to claude and adds the rubric row; the step shape gains disabledReason, which runStep passes to switchedOff. All per [06-compliance.md](06-compliance.md).
- The bin: outDir's folder list at report.mjs:23 gains judge. The bin passes baseRevision to ReportDoctor.examine and env to SetupFacts.read. The judge step, as 06-compliance.md gives it, goes before report-page in the step list at report.mjs:50-101. runInProcess at report.mjs:146-155 creates the log, passes its path to step.inProcess, and appends the stack on failure rather than overwriting.

## 4. Run It In CI, And Write It Down

- .github/workflows/build.yml's report job at build.yml:101-142, per [07-ci-and-config.md](07-ci-and-config.md).
- Tyto's report.config.mjs gains judgeSkipRules.
- The package README and docs/developer/3-code-health-report.md, per [08-docs.md](08-docs.md); CONTRIBUTING.md's line for the doc.
- Before merging: the CLAUDE_CODE_OAUTH_TOKEN secret exists in the repo's Actions secrets, made with claude setup-token. A person makes it; the build cannot.

## Check By Hand After Commit 4

The acceptance criteria in [../1-requirements/2-acceptance-criteria.md](../1-requirements/2-acceptance-criteria.md), starting with the token check, since every CI check rests on it. bun run report deletes reports/, so check first that no other session is reading it.
