---
created: 2026-12-15
updated: 2026-12-16
---

# Branch Judge

branch-judge.test.mjs in judge/tests, new. Each case writes a skill folder and the changed files to a temporary root, passes env naming the skill folder, and a callerFactoryFn returning a fake whose ask resolves, per prompt's path, a queue of ClaudeCallOutcomes values. The fake records each prompt and the factory's options.

## judge

```text
rubric = Rubric.read(env)                       throws before any call
write judge/system-prompt.md; hash it; schema from listRules
files = changeSet.files read by ChangedFileSelection.readChangedFile, null changedLines becoming every line
{ judged, skipped } = ChangedFileSelection.selectFiles(files, settings.judgeMaxFiles, isTest)
caller = callerFactoryFn({ systemPromptFile, schema, workDir })
ask the first file alone, then the rest JUDGE_CONCURRENCY at a time
  a failure: ask once more
  an answer: JudgeFindings.screen
write judge/findings.json and the log; remove workDir
throw naming each file whose second attempt failed
```

```text
every file answers
  writes findings.json with each file's kept findings, the model, the rubric hash and the skipped files
  writes the system prompt the factory was given
  asks the first file before any other starts
  removes the working folder
a file fails, then answers
  keeps its findings, and the log records both attempts
a file fails twice
  writes findings.json with the other files
  throws naming the file and its failure reason
CODE_HEALTH_RUBRIC_DIR unset
  throws naming it, and the factory is never called
a finding on an untouched line
  is left out of findings.json, and the log records the drop
an untracked file
  counts every line as changed, so a finding on any line is kept
the log
  holds each file's context tokens and its prompt
  holds the first answer's init fields
```

## ChangedFileSelection.selectFiles

```text
drop files with an empty changedLines; order source before test, then most changed lines, then path
first maxFiles judged; the rest skipped with the cap reason; an emptied file skipped with its own reason
```

```text
40 changed files and a cap of 30
  judges 30 and skips 10, naming the cap
a test file with more changed lines than a source file
  ranks after the source file
a modified file whose hunks only delete
  is skipped as having no changed lines, and does not count toward the cap
```
