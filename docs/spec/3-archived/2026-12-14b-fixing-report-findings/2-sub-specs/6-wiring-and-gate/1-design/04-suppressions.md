---
created: 2026-12-15
updated: 2026-12-15
---

# Suppressions

Every ESLint suppression this sub-spec adds, by the commit that promotes its rule. Each row was checked against reports/eslint/report.json on 2026-12-15: the line is today's, and the finding is still there. The reason is the sibling sub-spec's, from the decision named.

## Comment Forms

- A finding on a declaration line, such as a constructor's max-params or a function's length: `// eslint-disable-next-line <rule> -- <reason>` on the line above.
- A finding at line 1, max-classes-per-file: `/* eslint-disable max-classes-per-file -- <reason> */` as the file's first line, and `/* eslint-enable max-classes-per-file -- the union ends with the file */` as its last. obsidianmd's recommended config sets eslint-comments/disable-enable-pair without allowWholeFile, so a block disable needs its enable, and eslint-comments/require-description, so the enable needs a reason too. Found in G1's build; the config is left alone, since the community scan runs that plugin's rules.
- A loop whose nested blocks also break max-depth: `/* eslint-disable no-restricted-syntax, max-depth -- <reason> */` above the loop and `/* eslint-enable no-restricted-syntax, max-depth -- <short reason> */` below it, since the findings sit on several lines. A loop alone takes the next-line form.
- Every named rule must fire inside its comment's reach, or lint fails it as an unused directive. Lines move as the build goes, so find each site by the function named.

## G1: max-classes-per-file

| File under src                                   | Reason                                                     | Decision |
| ------------------------------------------------ | ---------------------------------------------------------- | -------- |
| engine/note-binding/target-resolution.ts         | A union read as one: TargetResolution and its three states | E5       |
| engine/turn/ending/turn-step-outcome.ts          | TurnStepOutcome, its two states and their factory          | E5       |
| engine/tools/outcomes/harness-tool-outcomes.ts   | HarnessToolOutcome's four states                           | E5       |
| engine/tools/note-reading/note-read-outcome.ts   | NoteReadOutcome's three states                             | E5       |
| engine/skill-gating/skill-declaration-outcome.ts | SkillDeclarationOutcome's two states                       | E5       |
| engine/skill-gating/applicable-skills.ts         | ApplicableSkills's two states and its factory              | E5       |
| shared/models/outcome.ts                         | A union and its states read together                       | D4.3     |
| model/providers/models/stream-timing.ts          | A union and its states read together                       | D4.3     |
| testUtils/evals/check/run-outcome.ts             | The union and its three states read as one definition      | D5-4     |

## G2: max-params

| File under src                                      | Site, line today       | Reason                                                                              | Decision |
| --------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------- | -------- |
| engine/turn/turn-runner-factory.ts                  | constructor, 24        | Holds every session-scoped part a turn-scoped class is built from                   | E3       |
| engine/tool-dispatcher.ts                           | constructor, 29        | Routes each call to the tool that runs it; its parts are injected                   | E3       |
| engine/turn/tool-dispatcher-factory.ts              | constructor, 30        | The session parts each turn's dispatcher is built from                              | E3       |
| engine/turn/conversation-turn-runner.ts             | constructor, 19        | The loop drives seven collaborators and one allowance                               | E3       |
| engine/tools/harness-tools-service.ts               | constructor, 18        | Routes eight harness tools, one collaborator each                                   | E3       |
| engine/turn/repositories/current-turn-repository.ts | constructor, 31        | What the turn opened on, each from a different source                               | E3       |
| engine/turn/model-service.ts                        | constructor, 22        | Five sources, each read by ask                                                      | E3       |
| engine/tools/search-tools-service.ts                | constructor, 26        | Three readers and two inputs read per call                                          | E3       |
| engine/progress-line.ts                             | constructor, 10        | Built through its named factories                                                   | E4       |
| engine/tool-call-outcome.ts                         | constructor, 9         | Built through its named factories, which set paired fields together                 | E4       |
| engine/note-editing/note-write.ts                   | constructor, 8         | Built through ofReplacedOffsets                                                     | E4       |
| model/providers/models/chat-message.ts              | constructor, 9         | Private, built only through named factories                                         | D4.4     |
| search/grep/grep-hits.ts                            | constructor, 8         | Each field is a separate fact the report states                                     | D4.4     |
| search/grep/note-grep.ts                            | searched, 67           | They pass GrepHits' facts through                                                   | D4.4     |
| search/grep/note-grep.ts                            | capped, 124            | They pass GrepHits' facts through                                                   | D4.4     |
| testUtils/evals/check/checked-assertion.ts          | constructor, 8; of, 34 | An assertion's four words and its held flag; bundling two only lengthens every call | D5-2     |
| testUtils/evals/spend/run-spend.ts                  | constructor, 10        | Private, called only by of and total, which set the six together                    | D5-3     |
| testUtils/evals/run/fake-app.ts                     | forCase, 26            | The vault's parts, which its tests build one at a time                              | D5-7     |

Sub-spec 2's E8 row, a test stub in conversation-turn-runner-endings.test.ts, has no finding left: sub-spec 4 gave ChatProvider.complete four parameters. It gets no comment.

## G3: no-restricted-syntax and max-depth

| File under src                                                 | Site, lines today                 | Form                      | Reason                                                                     | Decision |
| -------------------------------------------------------------- | --------------------------------- | ------------------------- | -------------------------------------------------------------------------- | -------- |
| engine/turn/conversation-turn-runner.ts                        | run's while, 38, 40               | block                     | Steps until the budget is spent or a step ends the turn                    | E6       |
| engine/turn/tool-call-executor.ts                              | executeToolCalls's for-of, 49     | next-line                 | Each call finishes before the next is guarded                              | E6       |
| engine/note-binding/workspace-note-locator.ts                  | loadUntilShowing's for-of, 65, 70 | block                     | Loads one leaf at a time and stops at the first match                      | E6       |
| engine/turn/ending/spoken-tool-call.ts                         | objectLength's for, 60 to 63      | block                     | Counts braces and stops at the one that closes the call                    | E6       |
| model/providers/server-sent-events.ts                          | readData's for-await, 8, 10, 11   | block                     | An async stream has no forEach; yield and return must sit in the generator | D4.6     |
| model/providers/server-sent-events.ts                          | readEvents's for, 20              | next-line                 | An async stream has no forEach                                             | D4.6     |
| model/providers/mistral-provider.ts                            | 86                                | next-line                 | An async stream has no forEach                                             | D4.6     |
| session/transcript/document/text-diff.ts                       | commonLines's while, 9, 10        | block                     | Two indices walk two arrays in step                                        | D3.5     |
| session/transcript/document/text-diff.ts                       | lengthTable's two fors, 21, 22    | block                     | Two indices walk two arrays in step                                        | D3.5     |
| session/transcript/document/text-diff.ts                       | between's four whiles, 43 to 49   | block, loops only         | Two indices walk two arrays in step                                        | D3.5     |
| session/transcript/document/tests/text-diff.test.ts            | longestCommon, 103, 104           | block                     | The textbook recurrence the code under test must match                     | D3.5     |
| testUtils/evals/run/case-runner.ts                             | 19                                | next-line                 | Runs await one after another; forEach would start them together            | D5-1     |
| testUtils/evals/run/turn-driver.ts                             | 41, 42, 45                        | block                     | Utterances run in order in one session; forEach would overlap them         | D5-1     |
| testUtils/evals/provider/retrying-chat-provider.ts             | 28, 29                            | block                     | Each retry waits for the one before; forEach would send them at once       | D5-1     |
| testUtils/evals/provider/tests/account-failure-breaker.test.ts | 17                                | next-line                 | Its calls must land in order for the breaker to count them in a row        | D5-1     |
| testUtils/evals/vault/daily-notes-settings.ts                  | parse, 39                         | next-line, max-depth only | The token check stays inside the try, which a bad format can throw in      | D5-6     |

between's block names no-restricted-syntax alone: it has no max-depth finding.

## G4: function length and complexity

| File under src                                                          | Site, line today | Rule                                          | Reason                                                             | Decision |
| ----------------------------------------------------------------------- | ---------------- | --------------------------------------------- | ------------------------------------------------------------------ | -------- |
| wiring/engine-factory.ts                                                | buildTurnFactory | max-lines-per-function                        | One argument per part TurnRunnerFactory takes, which E3 keeps wide | D6.4     |
| model/prompt/system-prompt-sections/skill-section.ts                    | rules, 13        | max-lines-per-function                        | One subject, each paragraph building on the last                   | D4.5     |
| search/grep/note-grep.ts                                                | searched, 67     | max-lines-per-function, added to G2's comment | They pass GrepHits' facts through                                  | D4.4     |
| session/transcript/document/transcript-entry-lines.ts                   | of, 8            | max-lines-per-function, complexity            | One case per PanelEntry kind, as HistoryEntry renders them         | D3.3     |
| session/views/SessionPanel.tsx                                          | SessionPanel, 55 | max-lines-per-function, at 60                 | Seven hooks and the handlers that join their results               | D3.3     |
| session/views/history/HistoryEntry.tsx                                  | HistoryEntry, 45 | complexity                                    | Each live control renders only on its own entry kind               | D3.3     |
| session/views/hooks/useEngineEvents.ts                                  | 29               | max-lines-per-function                        | One subscription per engine channel                                | D3.3     |
| session/views/hooks/useParkedAnswers.ts                                 | 29               | max-lines-per-function                        | One subscription per asker and the two settles                     | D3.3     |
| session/views/hooks/useRecording.ts                                     | 37               | max-lines-per-function                        | The refs and effects of one recording share its closure            | D3.3     |
| session/views/hooks/useRecordingLevel.ts                                | 29               | max-lines-per-function                        | The refs and frame loop of one meter share its closure             | D3.3     |
| session/transcript/document/turn/tests/transcript-earlier-turns.test.ts | 35               | tests/max-lines-per-function                  | The expected lines are the rendered block the case asserts         | D3.7     |

D6.4's row applies only if the user keeps the recommendation. The ten D5-5 tests take tests/max-lines-per-function, with sub-spec 5's reason: the function's length is the literal it asserts or arranges, kept beside the act it belongs to.

| File under src/testUtils/evals             | Line today |
| ------------------------------------------ | ---------- |
| results/tests/results-folder-suite.test.ts | 58         |
| run/tests/run-fixtures.ts                  | 20         |
| run/tests/turn-driver.test.ts              | 216        |
| case/parse/tests/eval-case-parser.test.ts  | 9          |
| page/tests/summary-markdown.test.ts        | 52         |
| case/tests/seed-cases.test.ts              | 28         |
| results/tests/run-log.test.ts              | 40         |
| run/tests/trajectory-reader.test.ts        | 10         |
| results/tests/given-section.test.ts        | 15         |
| spend/tests/spend-json.test.ts             | 21         |

Sub-spec 1's D1.2 row, twoSteps in src/testUtils/transcript-documents.ts, has no finding left, and gets no comment.

## G6 And G7

| File under src                          | Site, line today             | Rule                                 | Reason                                             | Decision |
| --------------------------------------- | ---------------------------- | ------------------------------------ | -------------------------------------------------- | -------- |
| session/views/hooks/useParkedAnswers.ts | settle, 79                   | no-param-reassign                    | Clearing the held resolver is what settles it once | D3.3     |
| recorder/tests/recorder.test.ts         | onstop 9, ondataavailable 10 | @typescript-eslint/naming-convention | MediaRecorder's own names                          | D13      |
| testUtils/fake-audio-context.ts         | close 11, resume 12          | @typescript-eslint/naming-convention | AudioContext's own names                           | D13      |
