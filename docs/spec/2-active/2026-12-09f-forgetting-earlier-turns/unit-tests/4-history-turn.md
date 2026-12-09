---
created: 2026-12-10
updated: 2026-12-10
---

# Abridging One Turn

Each test lands in the commit for its level, per [../7-tasks.md](../7-tasks.md). Fixtures build histories from ChatMessage factories and aToolCall in src/testUtils/builders.ts.

## HistoryTurn

In src/model/history/tests/history-turn.test.ts.

### withoutRefusals

```text
refusedIds = ids of results that are refusals
drop those results; drop those calls from each batch
batch with no calls left: words -> ChatMessage.model(words); none -> dropped
untouched messages keep their instance
```

```text
a turn with no refusal
  returns every message as the same instance
a batch of a refused call beside an accepted one
  keeps the accepted call and its result
  drops the refused call and its refusal
a batch whose only call was refused
  is dropped when it carried no words
  becomes a model message of its words when it carried some
every sent call
  has a result
```

### withLongContentClipped

```text
tool result -> clipResult(content)
batch -> each call's string args over 300 -> describeArgument; other args kept
```

```text
a long grep result
  is clipped
a write_note call
  carries its content's length, not its content
an answer_from_search call
  keeps its sources list whole
a short insert_text call
  is sent unchanged
```

### withOnlyUtteranceAndReply

```text
[utterance, reply]
reply = last message when ending in replied, answered, cancelled and it is a model text
  answered -> append buildSourcesLine(sources of the last answer_from_search not refused)
otherwise -> model(buildEndingLine(ending))
```

```text
a replied turn
  keeps the utterance and the reply, and no call
an answered turn
  appends the sources of the accepted answer
  ignores a refused answer_from_search before it
a cancelled turn
  keeps the stored cancelled note
an exhausted, stuck or failed turn
  keeps a line naming the ending
a turn with no ending
  keeps Not done.
a correction inside the turn
  is dropped with the calls
```
