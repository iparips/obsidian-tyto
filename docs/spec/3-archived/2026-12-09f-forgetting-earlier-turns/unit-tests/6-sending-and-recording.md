---
created: 2026-12-10
updated: 2026-12-10
---

# Sending And Recording

## ModelService.askModel

In src/engine/tests/edit-engine-earlier-turns.test.ts (new), through anEngine in src/testUtils/builders.ts with a provider whose complete records the messages it was sent.

```text
history = HistoryAbridger.abridge(sessionRepository.sessionHistory())
request carries history.getMessages()
recordCall(parts, stored length, budget, history.getEarlierTurnsIfCut())
complete(parts around history.getMessages())
```

```text
a second turn after a turn with a refusal
  sends the first turn with its refusal cut to Refused.
  stores the first turn whole
the transcript's step
  indexes the stored history, whose length the projection does not change
  holds the earlier turns as sent
a first turn
  records no earlier turns
```

## RecordedTurnStep

In src/session/transcript/tests/transcript-repository.test.ts, through the repository that builds every step.

```text
withProgressLines, withCharge and withProviderCall each carry earlierTurnsSent
a step recorded with earlier turns
  keeps them once its progress lines close, once it is charged, and once its provider call ends
```

## TranscriptRepository.recordCall

In src/session/transcript/tests/transcript-repository.test.ts.

```text
step.earlierTurnsSent = the argument, null when left out
```

```text
called with earlier turns
  keeps them on the step through a charge and a provider call
called without
  records null
```

## TranscriptEarlierTurns.build

In src/session/transcript/tests/transcript-earlier-turns.test.ts (new).

```text
no first step -> []
earlierTurnsSent null -> turn 0: []; otherwise: Earlier turns: sent as stored
otherwise -> heading, then one line or block per message
```

```text
a first turn with nothing cut
  writes nothing
a later turn with nothing cut
  writes the sent-as-stored line
a turn whose earlier turns were cut
  writes the user's words, the model's text, each call with its arguments as sent, and each result as sent
a turn that spent no step
  writes nothing
```

## TranscriptTurnSection.build

In src/session/transcript/tests/document/transcript-session-edges.test.ts.

```text
a turn whose first step carries earlier turns
  writes them under the utterance, above Setup
  writes them once, however many steps the turn spent
```

## SystemPrompt.build and EarlierTurnsSection.build

In src/model/prompt/tests/system-prompt.test.ts.

```text
[ModelsRole, Dictation, EarlierTurns, ...vault, ...skills, ...commands, ...search, ...question]
```

```text
a vault with no commands, no search and no skills
  produces the re-recorded release 3 fixture byte for byte
any vault
  states the earlier-turns section once, after the dictation rules
  states it above the vault's instructions
```

## PromptFactory.build

In src/model/prompt/tests/prompt-factory.test.ts.

```text
a request with no earlier turn
  carries the earlier-turns statement in its system prompt
```
