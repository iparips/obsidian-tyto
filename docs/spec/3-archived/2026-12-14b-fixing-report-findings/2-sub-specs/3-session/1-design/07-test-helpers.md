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
  readonly transcribeFn: Mock<(blob: Blob, mimeType: string) => Promise<Attempt<string>>>
  readonly processUtteranceFn: Mock<(text: string) => Promise<TurnResult>>
  render(overrides?: Partial<SessionPanelProps>): RenderResult
  goToBackground(): void
}
```

Gain, Change: a prop SessionPanel comes to require is added in one place, not four. The two mocks carry the Fn suffix the naming rule asks of a function-valued field; render passes them as the transcribe and processUtterance props.

## aProgressLine

Five tests write a ProgressLine out field by field, or through a helper of their own taking five parameters.

| Today                                                                  | New                                                       |
| ---------------------------------------------------------------------- | --------------------------------------------------------- |
| panel-reducer.test's aProgressLine, 5 parameters, returning the action | { type: 'progressLine', ...aProgressLine(label, detail) } |
| EntryProgress.test's aStep, 5 parameters                               | the shared builder                                        |
| transcript-step-progress.test, three 7-line literals per case          | the shared builder, one line each                         |
| transcript-entries.test, two 7-line literals                           | the shared builder                                        |

```typescript
// src/testUtils/panel-entries.ts (new)
export const aProgressLine = (
  label: string,
  detail: string,
  overrides: Partial<ProgressLine> = {},
): ProgressLine
```

Gain, Change: a field ProgressLine gains is defaulted once. The cases name only what their assertion reads, so the refused or direct-write flag shows where it matters. It clears the parameter findings and the long functions in transcript-step-progress.test and transcript-entries.test.

## Splits

| File, counted lines                | Split into                                                                                                                                                                                                                                                      |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SessionPanel.test.tsx, 767         | SessionPanelInput.test (mic, new session, hidden, unmount, typing); SessionPanel.test (cancelling, idle, rendered, target note); SessionPanelAsking.test (choice, question); SessionPanelEndings.test (the eight describes from line 759)                       |
| panel-reducer.test.ts, 618         | one file per action family of D3.1, each driving PanelReducer.reduce: panel-controls, turn-endings, reported-entries, progress-entries, asked-entries; progress-entries-spend takes the charged and provider-call describes, since progress-entries came to 277 |
| transcript-repository.test.ts, 289 | transcript-repository.test (to line 277); transcript-repository-calls.test (the call describes from line 278)                                                                                                                                                   |
| session-snapshot.test.ts, 263      | session-snapshot.test (round trips, the factory, panel entries); session-snapshot-messages.test (message, refusal, history written, read and rebuilt)                                                                                                           |

Each split follows describe blocks, so no case changes. The build counts each file after the harness lands. SessionPanelEndings.test came to 252, so SessionPanelFailures.test takes the panel-closed, transcription-failure and chat-failure describes.

D3.2 was taken, so SessionPanel.test's describe for instruction files, line 412, is deleted with the channel it drives.

## Mechanical Test Fixes

| File                                   | Today                                    | New                                      |
| -------------------------------------- | ---------------------------------------- | ---------------------------------------- |
| SessionPanel.test and four others      | listener, resolve                        | listenerFn, resolveFn (D7)               |
| transcript-repository.test.ts line 33  | for loop publishing progress lines       | forEach                                  |
| text-diff.test.ts lines 62 and 83      | for over 500 pairs                       | Array.from({ length: 500 }, ...).forEach |
| text-diff.test.ts longestCommon        | nested for, the reference implementation | unchanged, suppressed per D3.5           |
| EntryProgress.test, panel-reducer.test | local five-parameter builders            | deleted for aProgressLine                |

## Fake Data Builders (D3.7)

The ten test functions over 20 lines are long because of a fixture written out field by field. The user chose builders over suppressing them. Each builder names the fixture, so the case shows only what its assertion reads.

| Case, lines today                             | Builder                                                                                               | About |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----- |
| transcript-step-outcome, two cases, 24 and 23 | twoRepliedTurns(), the items, steps and endings both cases share; each adds its history               | 12    |
| transcript-setup, 35                          | aProgressEntry(...lines) with aProgressLine                                                           | 18    |
| transcript-setup's twoTurns, 23               | aPanelTurn(entries) and aProgressEntry                                                                | 12    |
| transcript-appendix, 26                       | noteContextWith(extra), the note text the case builds inline today                                    | 14    |
| transcript-step-tool-calls, 21                | aRepeatedGrep(pattern), the history of one call made twice                                            | 14    |
| transcript-earlier-turns, 33                  | aGrepExchange(pattern, result), the four messages sent                                                | 26    |
| HistoryTurn.test, 22                          | aPanelTurn with aUserEntry(text, transcriptionMs) and aProgressEntry                                  | 14    |
| session-snapshot.test's twelve kinds, 27      | oneOfEachPanelEntry()                                                                                 | 4     |
| SessionPanelRecording's two dispatches, 28    | the expected record as a plain constant beside the describe, since a builder in an assertion hides it | 13    |

```typescript
// src/testUtils/panel-entries.ts (new), which also takes aProgressLine above.
export const aProgressEntry = (...lines: ProgressLine[]): PanelEntry
export const aUserEntry = (text: string, transcriptionMs?: number): PanelEntry
export const aChoiceEntry = (candidates: string[], text: string, pending = false): PanelEntry
export const aPanelTurn = (entries: PanelEntry[], target: string | null = null): PanelTurn
export const oneOfEachPanelEntry = (): PanelEntry[]
// src/testUtils/transcript-documents.ts, beside aStep and twoSteps. aStep's version and
// turn go in an options object, { version = 1, turn = 0 }, which keeps it to four parameters.
export const twoRepliedTurns = (): Pick<TranscriptCase, 'items' | 'steps' | 'endings'>
export const aRepeatedGrep = (pattern: string): ChatMessage[]
export const aGrepExchange = (pattern: string, result: string): ChatMessage[]
export const noteContextWith = (extra: string): string
```

aProgressLine lives in panel-entries.ts too. transcript-earlier-turns stays near 26: its expected array is 22 lines of the rendered block, the assertion itself, and a builder producing it would repeat FencedListItem's logic in the test. That one case keeps a tests/max-lines-per-function suppression, in 1-design/08-suppressions.md.

useRecordingLevel.test's FakeAnalyser and FakeAudioContext move to src/testUtils/fake-analyser.ts and fake-audio-context.ts, one class each, clearing max-classes-per-file. Their close and resume names keep the parent's D13 suppression.

Gain, Change: a field a panel entry or a recorded step gains is defaulted once, and oneOfEachPanelEntry is the place a thirteenth entry kind gets added.
