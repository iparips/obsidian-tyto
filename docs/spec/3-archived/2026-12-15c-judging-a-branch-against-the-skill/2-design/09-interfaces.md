---
created: 2026-12-15
updated: 2026-12-16
---

# Interfaces

Plain .mjs, types in comments, paths under scripts/code-health-report, in build order. A ClaudeCallOutcomes value carries init, the first stream-json line's fields, for the log. The judge gets a folder of its own, judge/, beside runner/ and report-page/, and package.json's files list gains it. runner/ then holds ten files, the package limit, and judge/ ten. JudgeLog, ClaudeStreamJson and ChangedFileSelection (Report) each took a class of its own to keep BranchJudge and ClaudeCaller under the file limit, and JudgeSettings (Report) to keep ReportConfig (Report) under it.

## runner/run-arguments.mjs (new)

```javascript
export class RunArguments {
  static parse(argv) {} // { doctor: boolean, baseRevision: string | null, problems: string[] }
}
```

## runner/change-set.mjs (new)

```javascript
// A changed file: { path, status: 'added' | 'modified', diff: string | null, changedLines: number[] | null }
// diff and changedLines are null for an untracked file, every line of which is the branch's.
export class ChangeSet {
  static resolveMergeBase(root, baseRevision) {} // the commit, or null when git finds none
  static read({ root, sourceRoot, baseRevision, mergeBase, isInScopeFn }) {} // { baseRevision, mergeBase, files }
  static parseDiff(diffText) {} // changed files, deletions left out
  static parseChangedLines(fileDiff) {} // new-side numbers of the + lines
}
```

## judge/rubric.mjs (new)

```javascript
export const RUBRIC_DIR_VARIABLE = 'CODE_HEALTH_RUBRIC_DIR'
export class Rubric {
  // Throws naming the variable when it is unset or its folder holds no SKILL.md.
  static read(env) {} // { dir, files: [{ path, text }] }, SKILL.md first, then every other file by path
  static listRules(files) {} // string[], '<# title>: <## or ### heading>'
}
```

## judge/judge-prompt.mjs (new)

```javascript
export const JUDGE_INSTRUCTIONS = `...` // the text in 05-judge-prompt-and-log.md
export class JudgePrompt {
  static buildSystemPrompt(rubricFiles, skipRules) {} // string
  static buildFilePrompt(file, text, isTest) {} // string; file is a changed file
  static buildSchema(rules) {} // the JSON schema, rule as an enum
  static hashSystemPrompt(systemPrompt) {} // 12 hex characters of SHA-256
}
```

## judge/claude-call-outcomes.mjs (new)

```javascript
export class ClaudeCallOutcomes {
  static ofAnswer({ findings, model, contextTokens, seconds, init }) {} // { answered: true, ... }
  static ofFailure({ reason, detail, seconds, init }) {} // { answered: false, ... }; init null if none came
}
```

## judge/claude-caller.mjs and judge/claude-stream-json.mjs (new)

The seam the tests fake. Only ClaudeCaller.ask spawns claude.

```javascript
export const CALL_TIMEOUT = 5 * 60_000
export class ClaudeCaller {
  constructor({ model, systemPromptFile, schema, workDir, command }) {} // command: the path ToolPaths resolved
  async ask(prompt) {} // Promise of a ClaudeCallOutcomes value; never rejects
  describeCommand() {} // the argv and workDir, for the log
  static buildArgs({ model, systemPromptFile, schema }) {} // string[]
  static describeStop(timedOut, signal) {} // the timeout or the signal, or null when claude exited by itself
}
export class ClaudeStreamJson {
  static read({ stdout, stderr, exitCode, seconds }) {} // a ClaudeCallOutcomes value, from the stream-json lines
}
```

## judge/judge-findings.mjs (new)

```javascript
export class JudgeFindings {
  // findings: the answer's; lineCount: the file's lines; rules: Rubric.listRules
  static screen(findings, file, lineCount, rules) {} // { kept, dropped: [{ finding, reason }] }
}
```

## judge/branch-judge.mjs and judge/changed-file-selection.mjs (new)

```javascript
export const JUDGE_CONCURRENCY = 4
export class BranchJudge {
  constructor(callerFactoryFn) {} // ({ systemPromptFile, schema, workDir }) => a ClaudeCaller
  // Writes judge/system-prompt.md, judge/findings.json and the log; throws naming each file it could not judge.
  async judge({ changeSet, settings, root, out, env, logFile }) {}
}
export class ChangedFileSelection {
  // An untracked file's null changedLines become every line, read from disk with its text and lineCount.
  static readChangedFile(file, root) {}
  static selectFiles(files, maxFiles, isTestFn) {} // files as ChangedFileSelection.readChangedFile returns them; { judged, skipped: [{ path, reason }] }
}
```

## judge/judge-log.mjs (new)

```javascript
export class JudgeLog {
  static render({ run, judged, skipped, command, verdicts }) {} // logs/judge.log's sections, per 05-judge-prompt-and-log.md
}
```

The bin passes `(options) => new ClaudeCaller({ ...options, model: settings.judgeModel, command: tools.claude })`, since the prompt file, schema and folder exist only once BranchJudge has made them.

Signatures that change on the library's classes are in [10-changed-signatures.md](10-changed-signatures.md). The bin's changes are listed under commits 1 and 3 in [11-tasks.md](11-tasks.md).
