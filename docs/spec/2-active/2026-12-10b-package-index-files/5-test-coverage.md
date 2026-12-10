---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Test Coverage

Coverage is unchanged: no method gained a branch, and the moved classes keep their tests and their two pre-existing gaps.

Legend: [y] covered directly, [n] not covered, [i] indirect or incidental.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Recorder["Recorder [Recorder]<br/>Responsibility: records an utterance from the microphone<br/>Moved to recorder.ts"]
    Utterance["Utterance [Recorder, new file]<br/>Responsibility: holds one recording and its mime type"]
    PromptFactory["PromptFactory [Model Prompt]<br/>Responsibility: builds one turn's request messages<br/>Moved to prompt-factory.ts"]
    Parts["ModelRequestParts [Model Prompt]<br/>Responsibility: names each part of a request"]

    Recorder --> Utterance
    PromptFactory --> Parts
```

Arrows: uses-relationship (client to supplier).

## Recorder

### start, stop, cancel

```text
Recorder.start / stop / cancel   (body unchanged, file moved)
  [y] start: microphone refused -> transcription failure
  [y] start: picks the first supported mime type, else the browser default
  [n] stop: no recording -> empty Utterance
  [y] stop: recording -> Utterance with blob and mime type
  [y] stream: answered only while recording
  [y] cancel: discards the recording
```

- src/recorder/tests/recorder.test.ts, now importing '../recorder'

Gaps: stop with no recording running is untested. Pre-existing, and the move does not touch it.

## PromptFactory

### build

```text
PromptFactory.build(request)   (body unchanged, file moved)
  [y] date message names the request day, or today when none
  [y] budget message from the request's budget, between date and note context
  [y] system prompt carries the earlier-turns statement
  [n] no note bound -> NoNoteBoundMessage
```

- src/model/prompt/tests/prompt-factory.test.ts, now importing '../prompt-factory'
- src/model/prompt/tests/fixtures/release-3-prompt.txt still matches byte for byte

Gaps: the no-note-bound branch has no test in prompt-factory.test.ts. Pre-existing, and the move does not touch it.

## The Lint Rule

Not a production class, and not unit-tested. The design's probe table was run by hand: 16 rows, each giving its stated result. The rule holding the tree is checked by bun run lint on every verify.

Gaps: no automated test would catch a later edit that loosens the regex. The design accepts this.
