---
created: 2026-12-10
updated: 2026-12-10
---

# Stored Marks

## StoredMessages

In src/session/tests/session-snapshot.test.ts.

### of and toMessage

```text
of: the four fields as today; refused: true only when message.isRefusal()
toMessage: tool and refused -> toolCallRefusal; otherwise as today
```

```text
an unrefused message
  writes the four fields and no other key
a refusal
  writes refused true
  is read back as a refusal
refused on anything but a tool result
  is ignored
```

### ofHistory

```text
unmarked -> of(message) each
each turn -> first message with startsTurn true and turnEnding when the turn has one; the rest of(message)
```

```text
a history with no turns
  writes every message unmarked, as an older plugin would
a turn that ended exhausted
  marks its first message with startsTurn and exhausted
  marks no other message
a turn still running
  marks its first message with startsTurn and no turnEnding
an unmarked prefix before two turns
  writes the prefix unmarked, then each turn marked at its start
```

### toHistory

```text
before the first user message with startsTurn -> unmarked
each such message opens a turn; its turnEnding, when it names a kind, is the turn's ending
```

```text
a record written before the marks
  reads back as one unmarked prefix and no turns
a record of marked turns
  reads back each turn's messages and ending
an ending naming no kind
  is dropped, leaving the turn with none
an ending on a message without startsTurn
  is dropped
startsTurn on a message that is not the user's
  opens no turn
a correction stored after its turn's utterance
  stays inside that turn
```

## SessionSnapshotFactory.of

In src/session/tests/session-snapshot.test.ts.

```text
messages = StoredMessages.ofHistory(sessions.sessionHistory())
```

```text
a session of two turns, the second exhausted
  writes the ending on the second turn's first message
written and read back through toHistory and SessionRepository.restored
  keeps every message, every turn and every ending
  keeps the flat chat history equal to the one written
```

## SessionHistory.getMessages and HistoryTurn.getStoredSize

In src/model/history/tests/session-history.test.ts (new).

```text
getMessages -> unmarked, then each turn's messages, in order
getStoredSize -> every content length plus every call's arguments as JSON
```

```text
a prefix and two turns
  flattens to every message in stored order
a turn of content and call arguments
  counts every content and every argument as JSON
```

## SessionPanelPropsBuilder.buildFromSessionSnapshot

In src/wiring/tests/session-panel-props-builder.test.ts.

```text
a record of marked turns
  restores a session holding those turns and endings
  counts the restored messages for the transcript as before
```
