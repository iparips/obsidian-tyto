# Tests By Method: commits 5 to 8

Legend: [y] covered directly, [n] not covered, [i] indirect or incidental.

## HistoryTurn (Model History)

### withRefusalsShortened

```text
withRefusalsShortened()
  [y] no refusal -> this
  [y] each refusal -> Refused., call and words kept
```

- history-turn.test.ts: withRefusalsShortened, two tests.

### withLongContentClipped

```text
withLongContentClipped()
  [y] tool result over 500 -> clipResult
  [y] call with a string arg over 300 -> describeArgument, other args kept
  [y] no long arg -> same instance
```

- history-turn.test.ts: withLongContentClipped, three tests.

### withOnlyUtteranceAndReply

```text
withOnlyUtteranceAndReply()
  [y] ending stores a reply and last is model text -> last
    [y] answered -> append sources of the last accepted answer_from_search
    [y] answered with no sources -> reply alone
    [n] answered with no accepted answer -> reply alone
  [y] otherwise -> buildEndingLine(ending)
```

- history-turn.test.ts: withOnlyUtteranceAndReply, five tests.

Gaps: an answered turn with no accepted answer_from_search.

## AbridgedText (Model History, new)

```text
clipResult        [y] up to 500 unchanged   [y] longer clipped with count
describeArgument  [y] length grouped by thousands
buildEndingLine   [y] exhausted, stuck, failed, null
buildSourcesLine  [y] with and without .md
```

- abridged-text.test.ts: five tests.

## HistoryAbridger (Model History, new)

### abridge

```text
abridge(history)
  [y] unmarked prefix whole, refusals included
  [y] current turn whole
  [y] one back -> withRefusalsShortened
  [y] two back -> clipped
  [y] three back -> utterance and reply
  [y] over the cap -> one level older
  [y] current turn over the cap -> still whole
  [y] two asks of one turn -> same earlier turns
  [y] cutsAnything by instance -> getEarlierTurnsIfCut null or the turns
```

- history-abridger.test.ts: eight tests.

## ModelService (Engine Turn)

### askModel and recordCall

```text
askModel(budget)
  [y] request carries abridged messages
  [y] stored history keeps every message
  [y] step range indexes the stored history
  [y] step carries earlier turns as sent, null on a first turn
```

- edit-engine-earlier-turns.test.ts: five tests.

## TranscriptRepository and RecordedTurnStep (Session Transcript)

```text
recordCall(parts, length, budget, earlierTurnsSent = null)
  [y] earlier turns kept through charge and provider call
  [y] left out -> null
  [i] withProgressLines carries earlierTurnsSent
```

- transcript-repository.test.ts: two tests.

## TranscriptEarlierTurns and TranscriptTurnSection (Session Transcript)

```text
build(turnIndex, firstStep)
  [y] no first step -> []
  [y] nothing cut, turn 0 -> []
  [y] nothing cut, later turn -> sent as stored
  [y] cut -> heading and each message
TranscriptTurnSection.build
  [y] under the utterance, above the first step, once
```

- transcript-earlier-turns.test.ts: four tests.
- transcript-session-edges.test.ts: two tests.
