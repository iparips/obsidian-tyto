# Test Coverage: commits 5 to 8

Every new branch has a direct test; the gaps are scenarios the plan names that hold by construction.

Legend: [y] covered directly, [n] not covered, [i] indirect or incidental.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Model["ModelService [Engine Turn]<br/>askModel, recordCall"]
    Abridger["HistoryAbridger [Model History, new]<br/>abridge"]
    Abridged["AbridgedHistory [Model History, new]<br/>getMessages, getEarlierTurnsIfCut"]
    Turn["HistoryTurn [Model History]<br/>withRefusalsShortened, withLongContentClipped, withOnlyUtteranceAndReply"]
    Text["AbridgedText [Model History, new]<br/>clipResult, describeArgument, buildEndingLine, buildSourcesLine"]
    Repo["TranscriptRepository [Session Transcript]<br/>recordCall"]
    Section["TranscriptTurnSection [Session Transcript]<br/>build"]
    Earlier["TranscriptEarlierTurns [Session Transcript, new]<br/>build"]

    Model --> Abridger
    Model --> Repo
    Abridger --> Abridged
    Abridger --> Turn
    Turn --> Text
    Section --> Earlier
```

Arrows: uses-relationship (client to supplier).

## Gaps

- HistoryTurn.withOnlyUtteranceAndReply (Model History): an answered turn with no accepted answer_from_search.

Per method: [2-tests.md](2-tests.md).
