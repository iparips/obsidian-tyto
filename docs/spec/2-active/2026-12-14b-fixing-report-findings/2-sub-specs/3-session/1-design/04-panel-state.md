---
created: 2026-12-14
updated: 2026-12-14
---

# Panel State And Session Channels

## PanelReducer, By Action Family (D3.1, Taken)

reduce is one switch over 21 action types, 82 lines, complexity 22. Five of its cases end a turn and each opens with AskedEntries.turnEnded; three hand off to ProgressEntries and two to AskedEntries.

panel-action.ts keeps PanelAction as one exported union, now the union of five named family unions declared above it in the same file:

| Family union   | Actions                                                                 | Reduced by            |
| -------------- | ----------------------------------------------------------------------- | --------------------- |
| ControlAction  | recordingStarted, stopRequested, cancelled, cancelRequested, transcript | PanelControls (new)   |
| EndingAction   | summary, failed, turnExhausted, turnAnswered, turnCancelled             | TurnEndings (new)     |
| ReportAction   | instructions, warned, targetMoved, answer                               | ReportedEntries (new) |
| ProgressAction | progressLine, turnSpent, modelCallEnded                                 | ProgressEntries       |
| AskingAction   | choiceRequested, choiceAnswered, questionAsked, questionAnswered        | AskedEntries          |

| Today                                                     | New                                                                                                                                                       |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PanelReducer.reduce, 22 cases                             | reduce asks four family guards in turn and hands the rest to AskedEntries.reduce                                                                          |
| PanelReducer.withNothingToRetry                           | PanelControls.withNothingToRetry, beside its only two callers                                                                                             |
| five turnEnded calls, then each ending's entry            | TurnEndings.reduce calls AskedEntries.turnEnded once, then switches on the entry to add                                                                   |
| PanelReducer.withExhaustedEnding(state, summary, message) | TurnEndings.withExhaustedEnding(ended, summary, message), taking the already settled state                                                                |
| PanelReducer.cancelledText                                | TurnEndings.cancelledText                                                                                                                                 |
| ProgressEntries.withProgressLine, withSpend, withWait     | unchanged, plus ProgressEntries.reduce and handles                                                                                                        |
| AskedEntries.choiceAnswered, questionAnswered, turnEnded  | unchanged, plus AskedEntries.reduce; the two asking cases' literals move into private choiceRequested and questionAsked, which keep reduce under 20 lines |

Each family class but AskedEntries carries a guard, handles(action: PanelAction): action is XAction, which checks action.type against a record declared `{ summary: true, ... } satisfies Record<EndingAction['type'], true>`. The compiler holds the record to its union both ways, and the last call, AskedEntries.reduce, compiles only while every action has a family. AskedEntries has no guard, since it takes what the four guards leave and nothing would call one.

```typescript
// src/session/panel-reducer/turn-endings.ts (new); PanelControls, ReportedEntries alike,
// and ProgressEntries gains the same pair. AskedEntries gains reduce alone.
export class TurnEndings {
  static handles(action: PanelAction): action is EndingAction
  static reduce(state: PanelState, action: EndingAction): PanelState
}
```

Gain, Change. What every turn ending does, settling the open choice and question, is written once rather than five times, so a sixth ending cannot forget it. The asked and progress families' cases sit beside the helpers they already call.

What it does not buy: a reader after one case takes one hop more, the guard, than today's search of one switch. The user took the split in D3.1 with that cost known.

## ProgressEntries' Clone

withProgressLine, withSpend and withWait each find the open turn's last progress entry or open one, lines 17 to 21 against 34 to 38.

| Today                                     | New                                                                                       |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| the find-or-open block, three times       | private static withOpenProgress(state, changeFn: (entry: ProgressEntry) => ProgressEntry) |
| withSpend's open entry typed by a literal | each method passes only its change: append the line, set the spend, add the call          |

withOpenProgress starts a missing entry as { kind: 'progress', lines: [] } and applies changeFn to it, which yields the three openings today's literals write out. Gain, Change: where a turn's progress entry is found is one place.

## PanelState And PanelItems

| Today                                                         | New                                                               |
| ------------------------------------------------------------- | ----------------------------------------------------------------- |
| panel-state.ts holds PanelState and PanelItems                | models/panel-items.ts holds PanelItems; panel-state.ts imports it |
| change parameters on withOpenTurn, mapEntries, mapAll, mapped | changeFn                                                          |
| TurnSpendReport declared here and in session-listeners.ts     | declared here only                                                |

Gain, Find for PanelItems: transcript-turn.ts and useRecordedHistory call PanelItems.entriesOf, and the file is now named for it. The rename is mechanical.

## Session Channels

| Today                                                       | New                                                                                             |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| session-listeners.ts holds SessionListeners and Asker       | asker.ts holds Asker; turn-askers-service.ts imports it from there; not exported from the index |
| TurnSpendReport declared in session-listeners.ts            | deleted; useEngineEvents.ts imports it from models/panel-state instead                          |
| InstructionListeners, onInstructions, 'instructions' action | deleted (D3.2)                                                                                  |

TurnSpendReport is D17's duplicate export. Keeping panel-state's copy leaves the declaration with the panel's other report shapes, TurnWaitReport and ProgressLine. The comment on session-listeners' copy moves onto it.

Nothing calls InstructionListeners.publish outside its own file, and session-progress reports instructions as a step line instead. So onInstructions never fires, and the 'instructions' action is never dispatched. The 'instructions' entry kind stays: restored sessions hold it, and the transcript and entry weight read it. D3.2 asks whether the dead channel goes, which edits session/index.ts line 1 and wiring's session-panel-props-builder.ts lines 8, 29, 180, 185, 205, 214 and 242.

Gain, Find for Asker, which leaves a file named for the channels it is not.

## Smaller Fixes In Session's Root

| File                      | Today                                             | New                                                                         |
| ------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------- |
| session-progress.ts       | line 35, the running-low warning lambda, untested | a test, per [09-unit-tests.md](09-unit-tests.md)                            |
| turn-askers-service.ts    | userQuestionService untested                      | a test                                                                      |
| turn-askers-service.ts    | imports QuestionRequest from views/SessionPanel   | unchanged: the type is the view's, and the service serves it                |
| models/local-timestamp.ts | offset untested                                   | a test stubbing formatToParts to return no zone name, and getTimezoneOffset |
| models/entry-weight.ts    | EntryWeight exported, read only in file           | export dropped                                                              |

Gain, Test for each untested branch.
