---
created: 2026-12-14
updated: 2026-12-14
---

# Suppressions, Handed To Sub-spec 6

An eslint-disable comment for a rule eslint.config.mjs does not run is reported as an unused directive, and `bun run lint` runs with `--max-warnings 0`. So, as the parent's D13 already settles for the faked-API names, an ESLint suppression lands with the rule's promotion in sub-spec 6, not here. This build leaves each site as it is and this list says what sub-spec 6 adds. fallow-ignore comments are not ESLint's, so the D5 leftovers land in this build.

Only the rows the user accepts in [../3-decisions.md](../3-decisions.md) carry over. Line numbers are as the design leaves each file, so sub-spec 6 finds each site by its class and member rather than by line.

| File (src/engine/)                             | Site                                 | Rule                            | Reason in the comment                                               | Decision |
| ---------------------------------------------- | ------------------------------------ | ------------------------------- | ------------------------------------------------------------------- | -------- |
| turn/turn-runner-factory.ts                    | constructor                          | max-params                      | Holds every session-scoped part a turn-scoped class is built from   | E3       |
| tool-dispatcher.ts                             | constructor                          | max-params                      | Routes each call to the tool that runs it; its parts are injected   | E3       |
| turn/tool-dispatcher-factory.ts                | constructor                          | max-params                      | The session parts each turn's dispatcher is built from              | E3       |
| turn/conversation-turn-runner.ts               | constructor                          | max-params                      | The loop drives seven collaborators and one allowance               | E3       |
| tools/harness-tools-service.ts                 | constructor                          | max-params                      | Routes eight harness tools, one collaborator each                   | E3       |
| turn/repositories/current-turn-repository.ts   | constructor                          | max-params                      | What the turn opened on, each from a different source               | E3       |
| turn/model-service.ts                          | constructor                          | max-params                      | Five sources, each read by ask                                      | E3       |
| tools/search-tools-service.ts                  | constructor                          | max-params                      | Three readers and two inputs read per call                          | E3       |
| progress-line.ts                               | constructor                          | max-params                      | Built through its named factories                                   | E4       |
| tool-call-outcome.ts                           | constructor                          | max-params                      | Built through its named factories, which set paired fields together | E4       |
| note-editing/note-write.ts                     | constructor                          | max-params                      | Built through ofReplacedOffsets                                     | E4       |
| note-binding/target-resolution.ts              | file                                 | max-classes-per-file            | A union read as one: TargetResolution and its three states          | E5       |
| turn/ending/turn-step-outcome.ts               | file                                 | max-classes-per-file            | TurnStepOutcome, its two states and their factory                   | E5       |
| tools/outcomes/harness-tool-outcomes.ts        | file                                 | max-classes-per-file            | HarnessToolOutcome's four states                                    | E5       |
| tools/note-reading/note-read-outcome.ts        | file                                 | max-classes-per-file            | NoteReadOutcome's three states                                      | E5       |
| skill-gating/skill-declaration-outcome.ts      | file                                 | max-classes-per-file            | SkillDeclarationOutcome's two states                                | E5       |
| skill-gating/applicable-skills.ts              | file                                 | max-classes-per-file            | ApplicableSkills's two states and its factory                       | E5       |
| turn/conversation-turn-runner.ts               | run's while and the return inside it | no-restricted-syntax, max-depth | Steps until the budget is spent or a step ends the turn             | E6       |
| turn/tool-call-executor.ts                     | executeToolCalls's for-of            | no-restricted-syntax            | Each call finishes before the next is guarded                       | E6       |
| note-binding/workspace-note-locator.ts         | loadUntilShowing's for-of and its if | no-restricted-syntax, max-depth | Loads one leaf at a time and stops at the first match               | E6       |
| turn/ending/spoken-tool-call.ts                | objectLength's for and its ifs       | no-restricted-syntax, max-depth | Counts braces and stops at the one that closes the call             | E6       |
| tests/conversation-turn-runner-endings.test.ts | answeringByToolChoice's stub         | max-params                      | Matches ChatProvider.complete's five parameters                     | E8       |
