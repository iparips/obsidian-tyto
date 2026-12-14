---
created: 2026-12-14
updated: 2026-12-14
---

# Suppressions

## Handed To Sub-spec 6

eslint.config.mjs does not run the report's rules, and lint runs with --max-warnings 0, so an eslint-disable comment for one fails as an unused directive until the rule is promoted. As the parent's D13 settles for faked API names, this build leaves each site as it is, and sub-spec 6 adds these comments with the promotion.

Only rows whose decision the user accepts in [../3-decisions.md](../3-decisions.md) carry over. Sites are named by component or member, since the build moves lines.

| File (src/session/)                                              | Site                              | Rule                                 | Reason in the comment                                                            | Decision          |
| ---------------------------------------------------------------- | --------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------- | ----------------- |
| panel-reducer/panel-reducer.ts                                   | reduce                            | complexity, max-lines-per-function   | One exhaustive switch is the index of what moves the panel                       | D3.1, if declined |
| views/SessionPanel.tsx                                           | SessionPanel                      | max-lines-per-function               | Seven hooks and the handlers that join their results                             | D3.3              |
| views/history/HistoryEntry.tsx                                   | HistoryEntry                      | max-lines-per-function, complexity   | Each live control renders only on its own entry kind                             | D3.3              |
| views/history/HistoryTurn.tsx                                    | HistoryTurn, ProgressEntry        | max-lines-per-function               | Markup: one row per entry, the target under the utterance                        | D3.3              |
| views/history/HistoryList.tsx                                    | HistoryList                       | max-lines-per-function               | Markup: a turn or a loose entry per item                                         | D3.3              |
| views/history/EntryProgress.tsx                                  | EntryProgress                     | max-lines-per-function               | Markup: the summary and its list                                                 | D3.3              |
| views/history/EntryChoice.tsx                                    | EntryChoice                       | max-lines-per-function               | Markup: a button per candidate and the decline                                   | D3.3              |
| views/PanelHeader.tsx                                            | PanelHeader                       | max-lines-per-function               | Markup: title and two actions                                                    | D3.3              |
| views/InputRow.tsx                                               | InputRow                          | max-lines-per-function               | Markup: one control set per phase                                                | D3.3              |
| views/hooks/useEngineEvents.ts                                   | useEngineEvents                   | max-lines-per-function               | One subscription per engine channel                                              | D3.3              |
| views/hooks/useParkedAnswers.ts                                  | useParkedAnswers                  | max-lines-per-function               | One subscription per asker and the two settles                                   | D3.3              |
| views/hooks/useParkedAnswers.ts                                  | settle                            | no-param-reassign                    | Clearing the held resolver is what settles it once                               | D3.3              |
| views/hooks/useRecording.ts                                      | useRecording                      | max-lines-per-function               | The refs and effects of one recording share its closure                          | D3.3              |
| views/hooks/useRecordingLevel.ts                                 | useRecordingLevel                 | max-lines-per-function               | The refs and frame loop of one meter share its closure                           | D3.3              |
| transcript/document/transcript-entry-lines.ts                    | of                                | complexity, max-lines-per-function   | One case per PanelEntry kind, as HistoryEntry renders them                       | D3.3              |
| transcript/document/text-diff.ts                                 | commonLines, lengthTable, between | no-restricted-syntax, max-depth      | Two indices walk two arrays in step                                              | D3.5              |
| transcript/models/record/recorded-turn-step.ts                   | constructor                       | max-params                           | A record of fields, built by TranscriptRepository and copied by its with methods | D3.4              |
| transcript/models/transcript-source.ts                           | constructor                       | max-params                           | A value gathering what a document is built from                                  | D3.4              |
| transcript/document/tests/text-diff.test.ts                      | longestCommon                     | no-restricted-syntax, max-depth      | The textbook recurrence the code under test must match                           | D3.5              |
| views/hooks/tests/useRecordingLevel.test.ts                      | file                              | max-classes-per-file                 | The two Web Audio fakes the hook builds together                                 | D3.7              |
| views/hooks/tests/useRecordingLevel.test.ts                      | close, resume                     | @typescript-eslint/naming-convention | AudioContext's own names                                                         | parent D13        |
| the eight test functions in 6-test-helpers.md's Left As They Are | each case                         | tests/max-lines-per-function         | The literal is what the case asserts                                             | D3.7              |

## Landing In This Build

fallow comments are not ESLint's, so these land here.

| File (src/session/)                               | Site                       | Comment                                                                        |
| ------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| views/TytoOwl.tsx                                 | dangerouslySetInnerHTML    | fallow-ignore-next-line: the HTML is the TYTO_OWL_PATHS constant (D3)          |
| transcript/models/record/step-range.ts            | isEmpty, extendedTo        | fallow-ignore-next-line naming the caller, only if type-aware mode leaves them |
| views/hooks/recording-audio-graph.ts              | listenTo, readLevel, close | the same, naming useRecordingLevel                                             |
| views/hooks/useRecording.ts, useRecordingLevel.ts | useRef(() => {})           | v8 ignore next: overwritten on the next line before any read (D3.6)            |
