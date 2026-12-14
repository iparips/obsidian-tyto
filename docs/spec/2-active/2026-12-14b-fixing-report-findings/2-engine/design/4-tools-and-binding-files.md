---
created: 2026-12-14
updated: 2026-12-14
---

# Today | New: Tools, Binding, Editing And Skill Gating

Same columns as [3-turn-files.md](3-turn-files.md). Paths are under src/engine.

## tools/tool-schemas.ts

D6 splits it, into tools/schemas/, one file per tool group. TOOL_SCHEMAS keeps today's order, spread from the groups.

| Today, in tool-schemas.ts                                                  | New file in tools/schemas/   | Exports                                 |
| -------------------------------------------------------------------------- | ---------------------------- | --------------------------------------- |
| replace_text, insert_text, insert_at, write_note, both anchor descriptions | edit-tool-schemas.ts         | EDIT_TOOL_SCHEMAS                       |
| load_skill                                                                 | skill-tool-schema.ts         | LOAD_SKILL_SCHEMA                       |
| run_command                                                                | command-tool-schema.ts       | RUN_COMMAND_SCHEMA                      |
| glob_notes, grep_notes, read_note                                          | search-tool-schemas.ts       | SEARCH_TOOL_SCHEMAS                     |
| answer_from_search, open_note, choose_note                                 | found-note-tool-schemas.ts   | FOUND_NOTE_TOOL_SCHEMAS                 |
| resolve_date, list_tags                                                    | date-and-tag-tool-schemas.ts | DATE_AND_TAG_TOOL_SCHEMAS               |
| ask_user                                                                   | ask-user-tool-schema.ts      | ASK_USER_SCHEMA                         |
| TOOL_SCHEMAS                                                               | tool-schemas.ts              | TOOL_SCHEMAS, spread in the order above |
| ToolCatalogue, GUARDED_TOOLS, APPLICABLE_SKILLS_PROPERTY, SEARCH_TOOLS     | tool-catalogue.ts            | ToolCatalogue                           |

Test: find. A reader changing grep's arguments opens a 60-line file of search schemas rather than scrolling 390 lines. No test checks the order today, so commit 4 first adds one asserting it ([../unit-tests/6-changed-methods.md](../unit-tests/6-changed-methods.md)); today's order runs group by group, so spreading the groups keeps it.

## tools/harness-result.ts, harness-results.ts, harness-result-kind.ts

| Concern            | Today                                                              | New, in tools/outcomes/                                            | Test |
| ------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ | ---- |
| Union name         | HarnessResult                                                      | HarnessToolOutcome, in harness-tool-outcome.ts                     | find |
| States             | TextResult, ChoiceResult, OpenNoteResult, ObsidianCommandRanResult | TextReturned, ChoiceOffered, NoteOpenRequested, ObsidianCommandRan | find |
| States file        | harness-results.ts, 4 classes                                      | harness-tool-outcomes.ts, kept whole                               | E5   |
| Kind enum          | HarnessResultKind                                                  | HarnessToolOutcomeKind; values unchanged                           | find |
| TurnState, Refusal | In harness-result.ts                                               | In harness-tool-outcome.ts, unchanged                              |      |

Each state is named for the fact it asserts, per the skill. Fields keep their names, `result` included: a field name is not a type name, and renaming it would reach every reader for no finding.

## tools/search-tools-service.ts

| Concern                      | Today                                       | New                                                                                          | Test   |
| ---------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------- | ------ |
| Constructor                  | 5 params                                    | Unchanged, suppressed                                                                        | E3     |
| `reported`, static, 5 params | Records found paths, then builds the report | Instance `recordFoundPaths(turn, paths)`, shared with glob; static `reportOf` keeps the text | change |
| The skills-folder rule       | Written twice, in glob and in reported      | Once, in recordFoundPaths                                                                    | change |

## tools/harness-tools-service.ts

| Concern     | Today         | New                                       | Test |
| ----------- | ------------- | ----------------------------------------- | ---- |
| Constructor | 8 params      | Unchanged, suppressed: routes eight tools | E3   |
| Return type | HarnessResult | HarnessToolOutcome                        | find |

## tools/note-edit-tool.ts

| Concern                  | Today                                        | New                                                                                        | Test |
| ------------------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------ | ---- |
| applyOperation, 22 lines | The applied message and both refusals inline | Applied message stays; `static refusalOf(result, op, note)` builds the two anchor refusals | find |
| ApplyResult references   | ApplyResult                                  | WriteOutcome                                                                               | find |

## tools/note-reading/note-read-outcome.ts

| Concern                   | Today              | New              | Test |
| ------------------------- | ------------------ | ---------------- | ---- |
| Three classes in one file | The union's states | Kept, suppressed | E5   |

## tools/note-reading/note-read-tool-service.ts

| Concern                                     | Today            | New            | Test |
| ------------------------------------------- | ---------------- | -------------- | ---- |
| MAX_PATHS_PER_READ, MAX_BATCHED_NOTE_LENGTH | Exported, unread | Export dropped | find |

## note-binding/target-resolution.ts

| Concern                       | Today                                         | New                                                       | Test |
| ----------------------------- | --------------------------------------------- | --------------------------------------------------------- | ---- |
| Three classes in one file     | The union                                     | Kept, suppressed                                          | E5   |
| ResolutionFailed.instructions | Untested; never read                          | Deleted                                                   | E7   |
| Unused members, 9             | hasFailed, noteOrNull, instructions per state | Cleared by type-aware mode, else suppressed per D5        |      |
| A resolution that opened      | None                                          | `type OpenableResolution = TargetResolved \| NoNoteBound` | find |

## note-binding/workspace-note-locator.ts

| Concern                            | Today                    | New              | Test |
| ---------------------------------- | ------------------------ | ---------------- | ---- |
| loadUntilShowing's for and depth 2 | Loads one leaf at a time | Kept, suppressed | E6   |

## note-binding/note-opener.ts

| Concern                | Today                                         | New                                          | Test   |
| ---------------------- | --------------------------------------------- | -------------------------------------------- | ------ |
| hasEditor, lines 40-45 | A clone of commands/opened-note-wait.ts:60-65 | Calls sub-spec 4's MarkdownViews.findShowing | change |

Waits on sub-spec 4's commit; it is the last commit in [../7-tasks.md](../7-tasks.md).

## note-editing/note-write.ts

| Concern     | Today                          | New                   | Test |
| ----------- | ------------------------------ | --------------------- | ---- |
| Constructor | 5 params, private, one factory | Unchanged, suppressed | E4   |

## note-editing/note-operation-parser.ts

| Concern       | Today                           | New            | Test |
| ------------- | ------------------------------- | -------------- | ---- |
| NoteOperation | Exported, read only in the file | Export dropped | find |

## note-editing/target-note-writer.ts

| Concern | Today       | New                                                            | Test |
| ------- | ----------- | -------------------------------------------------------------- | ---- |
| Name    | ApplyResult | WriteOutcome: what `write` returns, Outcome per the house word | find |

## skill-gating/skill-declaration-outcome.ts, skill-gating/applicable-skills.ts

| Concern                           | Today                                          | New              | Test |
| --------------------------------- | ---------------------------------------------- | ---------------- | ---- |
| Two and three classes in one file | A union, and ApplicableSkillsFactory beside it | Kept, suppressed | E5   |
