---
created: 2026-12-10
updated: 2026-12-10
---

# Abridging The History

## AbridgedText

In src/model/history/tests/abridged-text.test.ts.

### clipResult and describeArgument

```text
clipResult: length <= 500 -> unchanged; else first 500 + newline + [clipped: N more characters]
describeArgument: [N characters, not resent], N grouped by thousands
```

```text
a result of 500 characters
  is unchanged
a result of 6,000 characters
  keeps the first 500 and says 5,500 more were clipped
an argument of 2,345 characters
  reads [2,345 characters, not resent]
```

### buildEndingLine and buildSourcesLine

```text
each kind
  exhausted, stuck and failed name their ending
null
  reads Not done.
sources with and without .md
  read Sources: [[a]], [[b]], each without .md
```

## HistoryAbridger.abridge

In src/model/history/tests/history-abridger.test.ts.

```text
unmarked prefix as stored; last turn whole as current
current = last turn; each finished turn at turnsBack + (size > cap ? 1 : 0):
  1 -> withRefusalsShortened; 2 -> clipped; 3+ -> utterance and reply
```

```text
a history that is all unmarked prefix and one current turn
  sends every message as stored and cuts nothing
an unmarked prefix before marked turns
  sends the prefix whole, refusals included
the current turn
  is sent whole, refusals included
the last finished turn
  is sent whole with its refusals cut to Refused.
the turn before it
  is clipped
a turn three back
  keeps its utterance and reply
a finished turn past the cap
  is one level older: the last finished turn clipped
  the turn before it reduced
the current turn past the cap
  is still sent whole
two asks within one turn
  send the same earlier turns
```

## AbridgedHistory

In src/model/history/tests/history-abridger.test.ts, through abridge.

```text
getMessages -> earlierTurns then currentTurn
getEarlierTurnsIfCut -> earlierTurns when cutsAnything, else null
```
