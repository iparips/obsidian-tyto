---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests

Every fix is a refactor, so most tests move with their subject and change only their import lines. The splits are in [design/6-test-helpers.md](design/6-test-helpers.md). New tests below are for coverage findings and for the classes a split creates. Names follow code-unit-tests: one branch per case, "does X when Y".

## Moved, Not Rewritten

These change shape but keep their tests' cases, which already reach every branch.

### The family reducers and their handles guards (D3.1)

```
PanelReducer.reduce: first family whose handles(action) is true reduces it; AskedEntries.reduce takes the rest
XFamily.reduce(state: PanelState, action: XAction): PanelState, one case per action
```

panel-reducer.test splits by family, every case still through PanelReducer.reduce, so routing is checked by each family's cases. The guards' records are checked by the compiler. TurnEndings.withExhaustedEnding(ended, summary, message) is private and reached through the turnExhausted cases.

### ProgressEntries.withOpenProgress

Private. The withProgressLine, withSpend and withWait cases already cover both of its branches: an open progress entry, and none.

### TranscriptTurnStep, its request and response, TurnStepHistoryReader, FencedListItem, TranscriptMetadata.streamMedians

The transcript document tests assert on the rendered document, by the convention their header states, and the request, response, outcome, earlier-turns and metadata files cover every branch these hold. None gets a test of its own. TranscriptTurnSection.step(step, next, turnStep) is reached by every multi-step case.

### EntryPorts through HistoryList, HistoryTurn and HistoryEntry

No new case. HistoryEntry.test passes the four handlers as separate props in 17 renders, lines 28 to 175: each becomes ports={{ ... }}. HistoryList and HistoryTurn tests pass none, so they are unchanged.

### The record groups (D3.4)

No new case. transcript-repository.test's assertions read the grouped paths, recordedSteps()[0].response.charge and the like, and so check withCharge, withProviderCall and withProgressLines through the groups. The document tests build steps through aStep, or the grouped constructor where they set a budget or earlier turns.

### RecordedTurnStep.partNamed, deleted

transcript-repository.test lines 238 and 267 find the part with parts.find((part) => part.name === name).

## useTurnRunner

```
runTurnFn(text, transcriptionMs):
  dispatch transcript; result = await processUtterance(text)
  answered and succeeded -> turnAnswered, notifySucceeded(value)
  succeeded              -> summary, notifySucceeded(value)
  cancelled              -> turnCancelled(notesWritten), no notice
  exhausted              -> turnExhausted(closingSummary, message), notifyFailed(message)
  otherwise              -> failed(step, message), notifyFailed(message)
```

views/hooks/tests/useTurnRunner.test.ts, through renderHook with a dispatch spy and aTurnResult:

- dispatches the transcript with the target note before the turn runs
- dispatches turnAnswered and notifies success when the turn ended on its answer
- dispatches the summary and notifies success when the turn succeeded
- dispatches turnCancelled and notifies nobody when the user cancelled
- dispatches turnExhausted with the closing summary when the turn ran out of steps
- dispatches failed and notifies the failure when the turn failed

SessionPanel's existing ending cases stay, as the panel-level check.

## CopyButton

```
click: write textFn() to the clipboard
  resolved -> label Copied, back to label after 1500 ms
  rejected -> label unchanged
```

views/tests/CopyButton.test.tsx, with fake timers and a stubbed navigator.clipboard:

- copies the text and reads Copied when the clipboard accepts it
- reads its label again 1500 ms after copying
- keeps its label when the clipboard refuses

PanelHeader's and HistoryEntry's copy cases stay, checking each passes its own text.

## StreamMedians.describeFigures

```
describeFigures(): firstAnswerMs null ? [] : ["first answer <Seconds> median"]
          + outputTokensPerSecond null ? [] : ["<TokenRate> median"]
```

Added to transcript/tests/stream-medians.test.ts:

- phrases both medians when calls reached both
- leaves out the first answer when no call answered
- returns nothing when no call streamed

## Coverage Findings

| Subject                                   | Case                                                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Asker.subscribe's unsubscribe             | answers with the fallback once the panel has unsubscribed                                                                             |
| SessionProgress, the running-low callback | publishes a warning when the turn runs low, line 35                                                                                   |
| TurnAskersService.userQuestionService     | returns the answer the panel gave to the question asker                                                                               |
| LocalTimestamp's offset                   | names the zone by its UTC offset when formatToParts returns no zone name, with getTimezoneOffset stubbed                              |
| entry-markdown-render                     | renders through MarkdownRenderer; opens an internal link on click; ignores a click off a link; unloads and stops listening on cleanup |
| SessionView getters                       | names its view type; names itself Tyto session; names its icon                                                                        |
| useEngineEvents                           | dispatches progressLine when a step is published; dispatches turnSpent when a spend is published                                      |
| TranscriptTurnStep's harness notes        | writes a retarget note in the Harness block of the session's last step                                                                |

entry-markdown-render.test mocks obsidian in its own file with vi.mock and importOriginal, adding Component and MarkdownRenderer, so sub-spec 1's shared mock is untouched.
