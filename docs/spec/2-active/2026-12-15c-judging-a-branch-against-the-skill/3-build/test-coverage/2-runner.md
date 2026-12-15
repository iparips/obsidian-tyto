# Runner

Tests in scripts/code-health-report/runner/tests.

## RunArguments (Report, new)

### parse

```text
parse(argv)
  [y] --doctor: doctor true
  [y] --base=<revision>: takeBase with its value
  [y] any other argument: unknown-argument problem
  [y] --base followed by a revision: takeBase, two arguments taken
  [y] --base last, or followed by a dashed argument: missing-revision problem
  [y] a second --base: given-twice problem
```

- run-arguments.test.mjs: every case in the plan, plus --base followed by --doctor.

> Gaps: none.

## ChangeSet (Report, new)

### resolveMergeBase, read, parseDiff, parseChangedLines

```text
resolveMergeBase: [y] git's commit  [y] null on a non-zero exit
read: diff against mergeBase plus untracked files
  [y] committed change, uncommitted change, untracked file, ignored file, outside sourceRoot, isInScopeFn rejecting
  [n] git failing: throws naming the command
parseDiff
  [y] modified, added, deleted left out, rename with an edit, pure rename
  [n] a path holding a space: trailing tab trimmed
parseChangedLines
  [y] + lines counted from +start  [y] two hunks  [y] deletions only
```

- change-set.test.mjs: real git in a temporary folder, plus inline diffs.

> Gaps: the git-failure throw and the trailing-tab trim.

## ReportConfig, StepOutcomes and ToolPaths (Report)

```text
findProblems
  [y] judgeModel empty  [y] judgeMaxFiles 0 or 2.5  [y] judgeSkipRules holding a number  [y] judge switch accepted
applyDefaults: [y] the three judge defaults and the judge switch on
switchedOff(reason): [y] default config note  [y] the note given
findOnPath: [y] second folder holds claude  [y] no executable bit  [y] empty PATH
resolve: [y] claude from process.env.PATH
```

- report-config, step-outcomes and tool-paths tests.

> Gaps: none.

## SetupFacts (Report)

### read

```text
versions.claude: [y] null, spawning nothing  [y] a script printing a version
claudeHasSafeMode: [y] --help lists it  [y] does not  [y] null without claude
rubric: [y] folder with SKILL.md  [y] folder without  [y] no variable
```

- setup-facts.test.mjs.

> Gaps: none.

## ReportDoctor, ToolChecks and EnvironmentChecks (Report)

### examine

```text
steps.judge = configured and a base revision
claude row
  [y] found: ok with version and path
  [y] missing and judge off: off
  [y] missing and judge on: fail with the install fix
  [y] no --safe-mode and judge on: fail with the upgrade fix
  [y] no --safe-mode and judge off: off
rubric row
  [y] judge off: off   [y] SKILL.md: ok
  [y] not set: fail    [y] no SKILL.md: fail naming the folder
renderDiagnosis
  [y] claude under Tools, judge under Steps, rubric under Environment
  [y] no base revision: judge off, running only with --base
```

- report-doctor.test.mjs: the every-check-ok case with a base revision, and a describe for the judge.

> Gaps: none.
