---
created: 2026-12-15
updated: 2026-12-16
---

# Build Review: Judging A Branch Against The Skill

## Build Review

2026-12-15, self-review of commits ab4e079 to e406d4d: changes requested. Build-1 to Build-5 were fixed on 2026-12-16, so the build is ready. Test coverage is in [test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: The setup check passes a claude too old for the judge's flags [fixed]

ToolPaths.findOnPath (Report) takes the first claude on the PATH, and ToolChecks (Report) marks it ok whatever its version. Under node, Volta's bin comes first and held claude 2.1.114, which has no --safe-mode, so every judge call would fail while --doctor reads ok. bun run report saw the shell's 2.1.347.

Fixed: SetupFacts.readClaudeHasSafeMode (Report, new) reads `claude --help` into the facts' claudeHasSafeMode, kept apart from versions so the version row keeps its shape. ToolChecks.checkClaude (Report, new) fails a claude without --safe-mode with the upgrade fix when the judge runs, and reads it off otherwise. --doctor --base origin/main under node now fails Volta's 2.1.114.

### Build-2: --doctor without --base lists the judge as on [fixed]

ReportDoctor.renderSteps (Report), runner/report-doctor.mjs:68-74, reads settings.steps, not the steps examine judged. Without --base the Steps section prints "on judge: runs claude", though the run will record it off.

Fixed: the bin passes baseRevision to ReportDoctor.renderDiagnosis, and ReportDoctor.renderSteps prints `off  judge: runs only with --base` when it is null.

### Build-3: A folder of unjudged files says the category skips test files [fixed]

FolderTree.getCell (Report) returns a bare notInScope for a folder whose files are all notInScope, so DetailsPane.createCategory (Report), report-page/page/details-pane.mjs:57-61, shows "Coding Guidelines Compliance does not cover test files", which is false.

Fixed: DetailsPane.getNotInScopeNote (Report, new) gives a folder its first file's note when every file's cell has one, else the test-files sentence.

### Build-4: Files and functions past the skill's size limits [fixed]

Measured with the skill's limits on the changed .mjs files; the base commit's figures in brackets.

- judge/claude-caller.mjs 134 lines, runClaude 22: split the stream-json reading into ClaudeStreamJson (Report, new).
- judge/branch-judge.mjs 121 lines: move readChangedFile and selectFiles into ChangedFileSelection (Report, new).
- report-page/priorities-markdown.mjs 133 (106), render 22: move describeCompliance and its helpers into ComplianceMarkdown (Report, new), as PriorityFileMarkdown is.
- report-page/page/toolbar.mjs 130 (under 120): move createStatus and its clauses into StatusLine (Report, new).
- report-page/page-data.mjs 129 (under 120), collectSources 23 (21): move the compliance sources and buildUnjudgedCell into ComplianceCells (Report, new).
- report-page/report-inputs.mjs read 21: extract readSingles.
- runner/report-config.mjs 146 (125): move the three judge checks into JudgeSettings (Report, new).
- report-page/ already held 17 files before this change, past the 10-file limit; the splits above add to it, so ComplianceMarkdown and ComplianceCells belong in a report-page/compliance/ folder.

Fixed: each split as proposed, with three changes. ClaudeCaller.runClaude dropped under 20 lines through ClaudeCaller.collectOutput (Report, new). PrioritiesMarkdown.render did through PrioritiesMarkdown.buildParts (Report, new), and PageData.collectSources through PageData.readCrap (Report, new). JudgeSettings went in judge/, not runner/, since runner/ already holds ten files; it also took the judge's defaults and check map, JUDGE_DEFAULTS and JUDGE_CHECKS. Each moved method's tests moved with it. report-config.mjs stays above 120 lines, as the base commit left it; see Pre-existing.

### Build-5: A failing git inside ChangeSet.read crashes the bin with a stack [fixed]

ChangeSet.readGit (Report) throws, and the bin calls read outside any step, bin/code-health-report.mjs readChangeSet. outDir is untouched, but the user gets a raw stack rather than a line.

Fixed: the bin's readChangeSet catches it, prints `--base <revision>: <message>` and exits 1. 03-change-set.md says so.

### Build-6: Design deltas found while building [fixed]

The library's ScopeFiles.isInScope existed but checked no sourceRoot; readStreamJson needed stderr and seconds; the log rendering needed its own class; ClaudeCaller needed the resolved command; claude's version sits in versions.claude; runner/ holds ten files, not eight.

Fixed: 03-change-set.md, 04-judge.md, 06-compliance.md, 09-interfaces.md, 10-changed-signatures.md, 11-tasks.md and the unit-test plans now say what was built.

### Checks

| Check             | Result                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Each decision D8 to D13 is in the code; the deltas found are Build-6, fixed in the spec                                    |
| Unrequested edits | None beyond the spec: pluralised counts, the dashed-revision guard and describeStop are each recorded in the spec          |
| New branch tests  | Every planned case is covered; gaps are listed in the coverage index                                                       |
| Leftovers         | None: no TODO, debug output, local path or story number in the changed code                                                |
| End to end        | bun run report --base origin/main with a planted noun method: Code Generation: Naming at line 15, the planted line, exit 0 |
| Unit suite        | 3150 passed, 1 skipped after the fixes; bun run verify passes                                                              |

### Open questions

- The CLAUDE_CODE_OAUTH_TOKEN secret does not exist yet: gh secret list returned none. A person makes it with claude setup-token before the first pull request run.
- The rule enum holds every ## and ### heading, Glossary and Workflows included. The end-to-end run filed a low-confidence finding under Code Generation: Splitting a class. The hand-labelled acceptance check should say whether the enum needs narrowing.

### Pre-existing

- bin/code-health-report.mjs was 223 lines with runProcess at 30 and printSummary at 26; this change took it to 278.
- runner/report-config.mjs was 125 lines before this change; after Build-4's split it is just above that, still past 120.
- report-page/file-findings.mjs was 123 lines before fromJudge.
- scripts/check-architecture-links.sh reports a broken link in docs/spec/3-archived/2026-12-10b-package-index-files/design/5-docs.md.
