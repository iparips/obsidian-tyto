---
created: 2026-12-15
updated: 2026-12-16
---

# Caller And Screen

Test files in judge/tests, both new: claude-caller.test.mjs and judge-findings.test.mjs. The stream-json lines are built inline, shaped as Claude Code 2.1.347 printed them on 2026-12-15.

## ClaudeCaller

### buildArgs

```text
-p, the model, stream-json and --verbose, the schema, the prompt file, then the isolation flags
```

```text
returns --safe-mode, --setting-sources with an empty value, --strict-mcp-config, --tools with an empty value, --permission-mode dontAsk and --no-session-persistence
passes the schema as one JSON argument
```

### ClaudeStreamJson.read

```text
parse each line; keep the init line and the result line
answer: exit 0, result not is_error, structured_output with findings
model from the first modelUsage key; context tokens: input + cache write + cache read
```

```text
an init and a successful result
  returns an answer with findings, model, context tokens and init
a result with is_error
  returns a failure carrying the result text
a result with no structured_output
  returns a failure naming it
exit 1 and no result line
  returns a failure with the exit code
a line that is not JSON
  skips it and reads the rest
```

### describeStop

```text
timed out: the timeout; else a signal: the signal; else null
```

### describeCommand

```text
the argv with the schema shown as its rule count, and the working folder
```

```text
a schema of 40 rules
  shows the schema as 40 rules, never the JSON
```

## ClaudeCallOutcomes

```text
ofAnswer: answered true with findings, model, context tokens, seconds and init
ofFailure: answered false with reason, detail, seconds and init
```

```text
ofAnswer
  sets answered true and carries every field given
ofFailure without an init
  sets answered false and init null
```

## JudgeFindings.screen

```text
drop: line past lineCount; line not in changedLines when they are set; rule not in rules
```

```text
a modified file
  keeps a finding on a changed line
  drops one on an untouched line, with that reason
an added file
  keeps a finding on any line
a finding past the last line
  drops it
a rule the rubric does not have
  drops it
```
