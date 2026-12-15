# Judge

Tests in scripts/code-health-report/judge/tests. No test runs claude.

## Rubric And JudgePrompt (Report, new)

```text
Rubric.read
  [y] SKILL.md then every other file by path  [y] dot files left out  [y] variable unset: throws  [y] no SKILL.md: throws
  [i] no references folder: SKILL.md alone
Rubric.listRules: [y] ## and ### under the title  [y] heading inside a fence left out
JudgePrompt.buildSystemPrompt: [y] Checked elsewhere when rules given  [y] none without
JudgePrompt.buildFilePrompt
  [y] modified: ranges and the diff  [y] added test file: every line, no change section
JudgePrompt.numberLines: [y] padded to the widest
buildSchema: [y] rule enum   hashSystemPrompt: [y] stable, [y] changes with the prompt
```

- rubric.test.mjs and judge-prompt.test.mjs.

> Gaps: none.

## ClaudeCaller, ClaudeStreamJson and ClaudeCallOutcomes (Report, new)

```text
ask / runClaude
  [i] success: the end-to-end run
  [n] spawn error  [n] timeout kills the group
buildArgs: [y] model, stream-json, schema as one argument, isolation flags
ClaudeStreamJson.read
  [y] answer: findings, model, context tokens, init
  [y] is_error: failure with the result text and stderr
  [y] no structured_output   [y] no result line   [y] non-zero exit after a result
  [y] a line that is not JSON skipped
describeStop: [y] timeout  [y] signal  [y] null
describeCommand: [y] the resolved command, the schema as its rule count
ofAnswer / ofFailure: [y] both
```

- claude-caller.test.mjs, claude-stream-json.test.mjs and claude-call-outcomes.test.mjs.

> Gaps: ask's spawn error and timeout, untested by design.

## JudgeFindings (Report, new)

### screen

```text
[y] past the last line: dropped
[y] rule not in the rubric: dropped
[y] modified, untouched line: dropped   [y] modified, changed line: kept
[y] added: any line kept
```

> Gaps: none.

## BranchJudge and JudgeLog (Report, new)

### judge

```text
[y] Rubric.read throws before any caller is built
write system-prompt.md; build the caller   [y] prompt file passed to the factory
ChangedFileSelection.readChangedFile: [y] untracked file: every line changed
ChangedFileSelection.selectFiles
  [y] past the cap: skipped with the cap reason
  [y] source before test   [y] most changed lines first
  [y] no changed lines: skipped, not counted
askAll
  [y] first file alone before the rest
  [n] more than one batch of four   [n] no files
judgeFile: [y] answered first time   [y] failed then answered   [y] failed twice
write findings.json: [y] kept findings, model, hash, skipped
throwIfFailed: [y] names the file and reason   [y] nothing to throw
[y] working folder removed
JudgeLog.render
  [y] attempts with context tokens   [y] drops   [y] prompts   [y] init fields
  [n] no init line from any call
```

- branch-judge.test.mjs, with a fake caller per path; changed-file-selection.test.mjs for selectFiles.

> Gaps: batching past one batch, an empty judged list, and the log's no-init branch.
