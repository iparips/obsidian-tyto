---
created: 2026-12-14
updated: 2026-12-14
---

# Test Helpers And Test Splits

Counts are the report's counted lines, against D11's limit of 240 for a test file.

## SessionPanelHarness

SessionPanel.test, SessionPanelRecording.test, SessionPanelRestore.test and SessionPanelTranscript.test each build the same recorder, transcribe and processUtterance fakes in a beforeEach, and their own renderPanel over the same required props.

| Today                                                                          | New                                                              |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| four beforeEach blocks building three fakes                                    | new SessionPanelHarness() in each beforeEach                     |
| four renderPanel closures                                                      | harness.render(overrides)                                        |
| SessionPanel.test's hiddenListeners and goToBackground                         | harness.goToBackground()                                         |
| SessionPanelTranscript's renderPanel, 22 lines with a TranscriptSource literal | harness.render({ transcriptOf }) with its own transcriptOf const |

```typescript
// src/testUtils/session-panel-harness.tsx (new)
export class SessionPanelHarness {
  readonly recorder: RecorderPort
  readonly transcribe: Mock<(blob: Blob, mimeType: string) => Promise<Attempt<string>>>
  readonly processUtterance: Mock<(text: string) => Promise<TurnResult>>
  render(overrides?: Partial<SessionPanelProps>): RenderResult
  goToBackground(): void
}
```

Gain, Change: a prop SessionPanel comes to require is added in one place, not four.

## aProgressLine

Five tests write a ProgressLine out field by field, or through a helper of their own taking five parameters.

| Today                                                                  | New                                                       |
| ---------------------------------------------------------------------- | --------------------------------------------------------- |
| panel-reducer.test's aProgressLine, 5 parameters, returning the action | { type: 'progressLine', ...aProgressLine(label, detail) } |
| EntryProgress.test's aStep, 5 parameters                               | the shared builder                                        |
| transcript-step-progress.test, three 7-line literals per case          | the shared builder, one line each                         |
| transcript-entries.test, two 7-line literals                           | the shared builder                                        |

```typescript
// src/testUtils/progress-lines.ts (new)
export const aProgressLine = (
  label: string,
  detail: string,
  overrides: Partial<ProgressLine> = {},
): ProgressLine
```

Gain, Change: a field ProgressLine gains is defaulted once. The cases name only what their assertion reads, so the refused or direct-write flag shows where it matters. It clears the parameter findings and the long functions in transcript-step-progress.test and transcript-entries.test.

## Splits

| File, counted lines                | Split into                                                                                                                                                                                                                                |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SessionPanel.test.tsx, 767         | SessionPanelInput.test (mic, new session, hidden, unmount, typing); SessionPanel.test (cancelling, idle, rendered, target note); SessionPanelAsking.test (choice, question); SessionPanelEndings.test (the eight describes from line 759) |
| panel-reducer.test.ts, 618         | one file per action family of D3.1, each driving PanelReducer.reduce: panel-controls, turn-endings, reported-entries, progress-entries, asked-entries                                                                                     |
| transcript-repository.test.ts, 289 | transcript-repository.test (to line 277); transcript-repository-calls.test (the call describes from line 278)                                                                                                                             |
| session-snapshot.test.ts, 263      | session-snapshot.test (round trips, the factory, panel entries); session-snapshot-messages.test (message, refusal, history written, read and rebuilt)                                                                                     |

Each split follows describe blocks, so no case changes. The build counts each file after the harness lands, and splits SessionPanelEndings.test by the panel-closed and failure describes if it is still over 240. If D3.1 is declined, panel-reducer.test splits by the same five groups under panel-reducer- prefixed names.

If D3.2 is taken, SessionPanel.test's describe for instruction files, line 412, is deleted with the channel it drives; if declined, it goes to SessionPanel.test with the idle and rendered describes.

## Mechanical Test Fixes

| File                                   | Today                                    | New                                      |
| -------------------------------------- | ---------------------------------------- | ---------------------------------------- |
| SessionPanel.test and four others      | listener, resolve                        | listenerFn, resolveFn (D7)               |
| transcript-repository.test.ts line 33  | for loop publishing progress lines       | forEach                                  |
| text-diff.test.ts lines 62 and 83      | for over 500 pairs                       | Array.from({ length: 500 }, ...).forEach |
| text-diff.test.ts longestCommon        | nested for, the reference implementation | unchanged, suppressed per D3.5           |
| EntryProgress.test, panel-reducer.test | local five-parameter builders            | deleted for aProgressLine                |

## Left As They Are

The test functions over 20 lines whose length is a literal the case asserts on: transcript-step-outcome (24, 23), transcript-setup (35, 23), transcript-appendix (26), transcript-step-tool-calls (21), transcript-earlier-turns (33), HistoryTurn.test (22), session-snapshot.test's twelve-kinds round trip (27), and SessionPanelRecording's two-dispatch case (28). Hoisting the fixture or the expected array into a const above the case moves the lines a reader needs out of the case they explain. D3.7 proposes suppressing them.
