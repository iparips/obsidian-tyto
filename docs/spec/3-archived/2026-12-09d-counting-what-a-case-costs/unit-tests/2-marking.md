---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: Marking A Refusal

## ChatMessage

In a new src/model/providers/tests/chat-message.test.ts, and one case in mistral-mapper.test.ts.

### toolCallRefusal and isRefusal

```text
refused = factory is toolCallRefusal
every other factory leaves refused false
```

```text
a refusal
  is a tool result answering its call id, with the reason as content
  says it is a refusal
  maps to the same API message a plain result with that content maps to
a plain tool result
  says it is not a refusal
a user, system or assistant message
  says it is not a refusal
```

## ToolCallOutcome

In a new src/engine/tests/tool-call-outcome.test.ts.

### buildChatMessage

```text
if refusal is set: ChatMessage.toolCallRefusal(id, result)
else: ChatMessage.toolCallResult(id, result)
```

```text
a refused outcome
  builds a refusal answering the call id
an edit that changed nothing, turned by asRefusal
  builds a refusal
a plain, answered or edited outcome
  builds a plain result with the outcome's result as content
```

## ToolCallExecutor

No test file of its own; its cases sit in the engine suites that already pin each refusal's text, asserting isRefusal() on the stored result beside the content they check.

### refuse

```text
second edit, moved target, repeated lookup -> ChatMessage.toolCallRefusal
```

```text
a batch of two edits, in edit-engine.test.ts
  marks the second edit's result a refusal
  leaves the applied first edit unmarked
an edit after a command moved the target, in edit-engine-harness.test.ts
  marks the refused edit's result
a lookup sent twice with nothing written between, in conversation-turn-runner-endings.test.ts
  marks the repeat's result
  leaves the first lookup's result unmarked
```

### executeToolCall

```text
append toolCallOutcome.buildChatMessage(call.id)
```

```text
the dispatcher refused the call
  an anchor not found, in edit-engine.test.ts: marked
  an open of a note the user did not choose, in edit-engine-model-chosen.test.ts: marked
  an edit declaring a skill nothing has read, in edit-engine.test.ts: marked
  answer_from_search with malformed sources, in edit-engine-harness.test.ts: marked, though no Refused line is published
the dispatcher did not refuse
  a search result, in edit-engine-harness.test.ts: unmarked
  a call after the user stopped the turn, in edit-engine-cancellation.test.ts: unmarked
```

## TrajectoryReader

In src/testUtils/evals/run/tests/trajectory-reader.test.ts.

### read

```text
results = map of call id to the tool-result message
each call -> { name, args, result: message content or '', refused: message isRefusal or false }
```

```text
a call answered by a refusal
  is recorded refused, with the reason as its result
a call answered by a plain result
  is recorded not refused
a call with no result in the history
  is recorded not refused, with an empty result
```

The first existing case compares whole calls, so its expectation gains refused false. The other two read result or expect an empty list, and stay as they are.
