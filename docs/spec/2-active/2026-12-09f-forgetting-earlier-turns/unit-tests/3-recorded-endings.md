---
created: 2026-12-10
updated: 2026-12-10
---

# Recorded Turns And Endings

## SessionRepository

In src/session/tests/session-repository.test.ts.

### startTurn and appendChatMessage

```text
startTurn(text): a new turn holding ChatMessage.user(text), ending null
appendChatMessage: to the last turn; before any turn, to the unmarked prefix
```

```text
an utterance
  opens a turn holding it
messages appended after it
  join that turn
a correction appended mid-turn
  joins the open turn and opens none
a second utterance
  opens a second turn
messages appended before any turn
  sit in the unmarked prefix
chatHistory
  returns every message in order, as before
```

### currentTurnNumber

```text
max(user messages in the unmarked prefix + turns.length, 1)
```

```text
no turn yet
  is turn one, the turn about to run
one turn holding a correction
  is turn one
two turns
  is turn two
a restored unmarked prefix of two utterances, then one turn
  is turn three
a restored history of two marked turns
  is turn two
```

### recordTurnEnding

```text
no turn -> nothing; last turn has an ending -> nothing; else set it
```

```text
an open turn
  takes the ending
a turn that already ended
  keeps its first ending
no turn
  records nothing
```

### restored and sessionHistory

```text
restored from a history with turns
  reports them from sessionHistory, endings included
  opens the next utterance as a further turn
restored from an unmarked history
  holds it all as the prefix
```

## TurnEndingService.recordEnding and ConversationTurnRunner.recordEndingAndGetResult

In src/engine/tests/conversation-turn-runner-endings.test.ts.

```text
recordEndingAndGetResult: transcript's recordEnding, then turnEndingService.recordEnding(kind) -> recordTurnEnding(kind)
```

```text
for each ending: replied, answered, cancelled, failed, exhausted, stuck
  sets that kind on the turn the utterance opened
an empty reply
  sets failed and appends nothing
```

## ModelService.correctAnswer

In src/engine/tests/conversation-turn-runner-answer-correction.test.ts.

```text
a correcting turn
  keeps the rejected reply and the correction inside the one turn
  leaves the session holding one turn
```

## EditEngine.runTurn

In src/engine/tests/edit-engine.test.ts.

```text
sessionRepository.startTurn(text)
runner fails to build -> recordTurnEnding(Failed), return the failure
```

```text
an utterance
  opens a turn holding it
the runner fails to build
  ends that turn failed
```
