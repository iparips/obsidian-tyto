---
created: 2026-12-14
updated: 2026-12-14
---

# Suppressions

## Handed To Sub-spec 6

eslint.config.mjs does not run the report's rules, and lint runs with --max-warnings 0, so an eslint-disable comment for one fails as an unused directive until the rule is promoted. As the parent's D13 settles for faked API names, this build leaves each site as it is, and sub-spec 6 adds these comments with the promotion.

Only rows whose decision the user accepts in [../3-decisions.md](../3-decisions.md) carry over. Sites are named by component or member, since the build moves lines. Today is the value the report gave on 2026-12-14; After build is the design's estimate once the genuine fixes land, and sub-spec 6 suppresses only what is still over. Paths are where the build leaves each file. D3.1 was taken, so reduce no longer needs one. Under D3.8, a .tsx function is held to 60 lines, so the components under 60 after the build left this list: HistoryTurn, HistoryList, EntryProgress, EntryChoice, PanelHeader, InputRow, and HistoryEntry's length.

| File (src/session/)                                             | Site                              | Rule                                 | Limit     | Today   | After build                                   | Reason in the comment                                      | Decision   |
| --------------------------------------------------------------- | --------------------------------- | ------------------------------------ | --------- | ------- | --------------------------------------------- | ---------------------------------------------------------- | ---------- |
| views/SessionPanel.tsx                                          | SessionPanel                      | max-lines-per-function               | 60        | 100     | about 76                                      | Seven hooks and the handlers that join their results       | D3.3       |
| views/history/HistoryEntry.tsx                                  | HistoryEntry                      | complexity                           | 10        | 13      | about 10, suppressed only if still over       | Each live control renders only on its own entry kind       | D3.3       |
| views/hooks/useEngineEvents.ts                                  | useEngineEvents                   | max-lines-per-function               | 20        | 53      | about 49, less the instructions effect (D3.2) | One subscription per engine channel                        | D3.3       |
| views/hooks/useParkedAnswers.ts                                 | useParkedAnswers                  | max-lines-per-function               | 20        | 37      | 37                                            | One subscription per asker and the two settles             | D3.3       |
| views/hooks/useParkedAnswers.ts                                 | settle                            | no-param-reassign                    | 0 writes  | 1       | 1                                             | Clearing the held resolver is what settles it once         | D3.3       |
| views/hooks/useRecording.ts                                     | useRecording                      | max-lines-per-function               | 20        | 60      | 60                                            | The refs and effects of one recording share its closure    | D3.3       |
| views/hooks/useRecordingLevel.ts                                | useRecordingLevel                 | max-lines-per-function               | 20        | 67      | 67                                            | The refs and frame loop of one meter share its closure     | D3.3       |
| transcript/document/transcript-entry-lines.ts                   | of                                | max-lines-per-function               | 20        | 29      | 29                                            | One case per PanelEntry kind, as HistoryEntry renders them | D3.3       |
| transcript/document/transcript-entry-lines.ts                   | of                                | complexity                           | 10        | 12      | 12                                            | One case per PanelEntry kind, as HistoryEntry renders them | D3.3       |
| transcript/document/text-diff.ts                                | commonLines, lengthTable, between | no-restricted-syntax                 | 0 loops   | 7       | 7                                             | Two indices walk two arrays in step                        | D3.5       |
| transcript/document/text-diff.ts                                | commonLines, lengthTable          | max-depth                            | 1         | 2       | 2                                             | Two indices walk two arrays in step                        | D3.5       |
| transcript/document/tests/text-diff.test.ts                     | longestCommon                     | no-restricted-syntax                 | 0 loops   | 2       | 2                                             | The textbook recurrence the code under test must match     | D3.5       |
| transcript/document/tests/text-diff.test.ts                     | longestCommon                     | max-depth                            | 1         | 2       | 2                                             | The textbook recurrence the code under test must match     | D3.5       |
| views/hooks/tests/useRecordingLevel.test.ts                     | close, resume                     | @typescript-eslint/naming-convention | Fn suffix | 2 names | 2 names                                       | AudioContext's own names                                   | parent D13 |
| transcript/document/turn/tests/transcript-earlier-turns.test.ts | case at line 38                   | tests/max-lines-per-function         | 20        | 33      | about 26                                      | The expected lines are the rendered block the case asserts | D3.7       |

## Report Config Change, For Sub-spec 6 (D3.8)

eslint.report.config.mjs was sub-spec 1's file and is already built, so sub-spec 6 adds this with the rules' promotion, unless the parent places it sooner. A block after the source block, before the tests block:

```js
// Markup is long but shallow, so a component gets 60 lines; branching is still held to 10.
// A hook defined in a .tsx file would shelter under that limit, so none may be.
{
  files: ['src/**/*.tsx'],
  ignores: TESTS,
  rules: {
    'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
    'no-restricted-syntax': [
      ...RULES['no-restricted-syntax'],
      { selector: 'FunctionDeclaration[id.name=/^use[A-Z]/]', message: HOOK_IN_TSX },
      { selector: 'VariableDeclarator[id.name=/^use[A-Z]/]', message: HOOK_IN_TSX },
    ],
  },
},
```

HOOK_IN_TSX reads "Define a hook in a .ts file under hooks/, where it is held to 20 lines." The block repeats the loop selectors because a later no-restricted-syntax replaces the earlier list rather than adding to it. A handler nested in a component is measured on its own against 60 too; complexity still bounds it. On 2026-12-14 no .tsx file under src defines a use-prefixed function, so the new rule reports nothing today. Sub-spec 6 carries both into eslint.config.mjs with the rest.

## Landing In This Build

fallow comments are not ESLint's, so these land here.

| File (src/session/)                               | Site                       | Comment                                                                        |
| ------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| views/TytoOwl.tsx                                 | dangerouslySetInnerHTML    | fallow-ignore-next-line: the HTML is the TYTO_OWL_PATHS constant (D3)          |
| transcript/models/record/step-range.ts            | isEmpty, extendedTo        | fallow-ignore-next-line naming the caller, only if type-aware mode leaves them |
| views/hooks/recording-audio-graph.ts              | listenTo, readLevel, close | the same, naming useRecordingLevel                                             |
| views/hooks/useRecording.ts, useRecordingLevel.ts | useRef(() => {})           | v8 ignore next: overwritten on the next line before any read (D3.6)            |
