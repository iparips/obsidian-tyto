# Test Coverage: Session Build

Every new or reshaped branch is reached by a test, and the design's test plan has no case left unwritten. Markers: [y] covered directly, [n] not covered, [i] reached through another unit's tests.

```mermaid
flowchart LR
    Panel["SessionPanel [Session]<br/>Responsibility: joins the hooks and lays out the three regions"]
    Runner["useTurnRunner [Session, new]<br/>Responsibility: runs a turn and writes its ending"]
    Reducer["PanelReducer [Session]<br/>Responsibility: routes an action to its family"]
    Families["PanelControls, TurnEndings, ReportedEntries [Session, new]<br/>Responsibility: reduce one family of actions each"]
    List["HistoryList, HistoryTurn, HistoryEntry [Session]<br/>Responsibility: render entries, taking EntryPorts"]
    Copy["CopyButton [Session, new]<br/>Responsibility: holds the clipboard rule"]
    Step["TranscriptTurnStep [Session]<br/>Responsibility: writes one step's Request, Response and Harness blocks"]
    Reader["TurnStepHistoryReader [Session, new]<br/>Responsibility: slices a step's history"]

    Panel --> Runner
    Panel --> Reducer
    Panel --> List
    Reducer --> Families
    List --> Copy
    Step --> Reader
```

Arrows: uses-relationship (client to supplier).

## useTurnRunner (Session, new)

```text
runTurnFn(text, transcriptionMs)
  [y] dispatch transcript with the target note
  [y] answered and succeeded -> turnAnswered, notifySucceeded
  [y] succeeded -> summary, notifySucceeded
  [y] cancelled -> turnCancelled, no notice
  [y] exhausted -> turnExhausted, notifyFailed
  [y] otherwise -> failed, notifyFailed
```

- useTurnRunner.test, one case per line above
- SessionPanelEndings and SessionPanelFailures keep the panel-level ending cases

Gaps: none.

## PanelReducer (Session)

```text
reduce(state, action)
  [y] PanelControls.handles -> PanelControls.reduce
  [y] TurnEndings.handles -> TurnEndings.reduce, which calls AskedEntries.turnEnded once
  [y] ReportedEntries.handles -> ReportedEntries.reduce
  [y] ProgressEntries.handles -> ProgressEntries.reduce
  [y] otherwise -> AskedEntries.reduce
```

- panel-reducer/tests: panel-controls, turn-endings, reported-entries, progress-entries, progress-entries-spend and asked-entries, all through PanelReducer.reduce
- ProgressEntries.withOpenProgress: [y] an open entry, [y] none, through the progress-line, spend and wait cases

Gaps: none. The guards' records are checked by the compiler, not a test.

## HistoryEntry and CopyButton (Session)

```text
HistoryEntry({ entry, ports })
  [y] pending choice and ports.onChooseNote -> EntryChoice
  [y] pending question and ports.onPickSuggestion -> EntrySuggestions
  [y] retryable error and ports.onRetry -> Retry button
  [y] reply weight -> CopyButton
CopyButton({ textFn })
  [y] clipboard accepts -> Copied, then the label again after 1500 ms
  [y] clipboard refuses -> label kept
```

- HistoryEntry.test, its 17 renders passing ports
- CopyButton.test, with fake timers
- PanelHeader.test reaches CopyButton through the transcript button: [i]

Gaps: none.

## Transcript Document (Session)

```text
TranscriptTurnStep.build(step, history, progressLines, ending)
  [y] Request block, through TranscriptStepRequest
  [y] Response block, through TranscriptStepResponse
  [y] Harness block: progress lines, harness notes on the session's last step, Outcome
TurnStepHistoryReader.getHistoryOf(step, next, ending)
  [y] next step -> its slice
  [y] last step, ending in the model's words -> the whole tail
  [y] last step, other endings -> the tail up to the model's last note
StreamMedians.describeFigures
  [y] both medians; [y] first answer left out; [y] nothing for a buffered call
```

- tests/document: request, response, outcome, progress, tool-calls, metadata and session-edges
- stream-medians.test for describeFigures

Gaps: none.

## Coverage Findings (Session)

| Subject                               | Test                                        |
| ------------------------------------- | ------------------------------------------- |
| Asker's unsubscribe                   | asker.test                                  |
| SessionProgress running-low callback  | session-progress.test                       |
| TurnAskersService.userQuestionService | turn-askers-service.test                    |
| LocalTimestamp's offset               | local-timestamp.test, formatToParts stubbed |
| entry-markdown-render                 | entry-markdown-render.test, five cases      |
| SessionView getters                   | session-view.test, three cases              |
| useEngineEvents progressLine, spend   | useEngineEvents.test                        |

Gaps: none. The two useRef placeholders carry v8 ignore comments, per D3.6.
