---
created: 2026-12-15
updated: 2026-12-15
---

# Test Coverage: Suite Run And Case Parsing

Legend: [y] covered directly, [n] not covered, [i] covered only through another path.

### SuiteRunReader.read And GitState.read

```text
SuiteRunReader.read(provider, model, effort, git = GitState.read())
  [y] records provider, model and effort with the given git facts
  [i] default git -> only suite.eval.ts
GitState.read
  [y] GITHUB_SHA set -> its seven characters, clean
  [y] else git -> commit, clean or uncommitted
```

- suite-run-reader.test.ts, git-state.test.ts.

### EvalCaseParser.parseAll And GivenParser.parseEditorText

```text
parseAll
  [y] a malformed file -> its message
  [y] repeated id -> both paths
  [i] else every case -> seed-cases.test.ts through CaseFiles.load
parseEditorText
  [y] editor text without a target -> fails
  [y] with a target -> the text
```

- eval-case-parser.test.ts, eval-case-parser-malformed.test.ts, seed-cases.test.ts.

### RetryingChatProvider And PanelRecorder

```text
RetryingChatProvider, no waitFn
  [y] the retry waits the first delay on the clock
PanelRecorder warnings subscriber
  [y] a running-low warning lands as the panel shows it
```

- retrying-chat-provider.test.ts, panel-recorder.test.ts.
