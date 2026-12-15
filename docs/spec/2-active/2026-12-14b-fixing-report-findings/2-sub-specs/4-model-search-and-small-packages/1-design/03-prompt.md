---
created: 2026-12-14
updated: 2026-12-14
---

# The Prompt: search-section.ts And Its Tests

search-section.ts splits along the headings the prompt already has, per D6, and a second fixture proves not one byte moved. Gain R: a reader after the tagging rules opens tagging-rules.ts rather than scrolling 193 lines of one array.

## The Fixture Comes First

The release-3 fixture is the search-off prompt, so it holds none of search-section's text. A new fixture records the prompt with every section on, from today's code, before any prompt file is touched.

- File: src/model/prompt/tests/fixtures/every-section-prompt.txt
- Built from `SystemPrompt.build(chain, commands, skills, true)`, with one AGENTS.md file in the chain, two allowed commands and two skills, all invented
- Recorded by a scratch test that writes `SystemPrompt.build(...).content` to the file, run once and deleted. The committed test reads the file with `?raw` and compares with toBe, as the release-3 test does

The two byte-for-byte tests then sit together in a new system-prompt-fixtures.test.ts. The release-3 test moves there with its long comment, unchanged.

## search-section.ts

| Today                                                      | New                                                                              |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------- |
| SearchSection.build(searchEnabled), private static rules() | Unchanged signatures; rules() joins eight blocks                                 |
| rules() returns one 189-entry array joined by '\n'         | rules() returns `[...blocks].map((lines) => lines.join('\n')).join('\n\n')`      |
| The opening five lines inside the array                    | REACH_ORDER, a module constant in search-section.ts, since it leads the section  |
| Every heading's lines inside the same array                | One constant per heading, in the new folder system-prompt-sections/search-rules/ |

rules() keeps its NFR6 comment. The eight blocks, in today's order:

| Constant            | File (search-rules/)   | Today's lines | Opens with                       |
| ------------------- | ---------------------- | ------------- | -------------------------------- |
| REACH_ORDER         | ../search-section.ts   | 12-16         | Reach a note in this order       |
| GLOBBING_RULES      | globbing-rules.ts      | 18-56         | Globbing:                        |
| GREPPING_RULES      | grepping-rules.ts      | 58-118        | Grepping:                        |
| SEARCH_RESULT_RULES | search-result-rules.ts | 120-133       | Reading what a search returned:  |
| ASKING_RULES        | offering-rules.ts      | 135-139       | Asking:                          |
| CHOOSING_RULES      | offering-rules.ts      | 141-147       | Choosing and opening:            |
| TAGGING_RULES       | tagging-rules.ts       | 149-171       | Tagging:                         |
| ANSWER_RULES        | answer-rules.ts        | 173-200       | Searching never changes the note |

Asking and choosing share a file: both say when to offer notes to the user rather than search again, and apart they are five and seven lines.

### Why the join is byte for byte

Today's array holds the blocks' lines with a lone '' between each pair, seven in all, and none inside a block. Joining with '\n' therefore puts '\n\n' between blocks and '\n' within one. Joining each block with '\n' and the blocks with '\n\n' produces the same string. A block that gains or loses an inner '' breaks this, and the new fixture fails.

### New interfaces

Each file under search-rules/ exports constants only, declaration-only, as setting-rows.ts does:

```typescript
// system-prompt-sections/search-rules/grepping-rules.ts (new)
export const GREPPING_RULES: readonly string[] = [
  'Grepping:',
  // ...today's lines 59 to 118, character for character
]

// system-prompt-sections/search-rules/offering-rules.ts (new)
export const ASKING_RULES: readonly string[] = ['Asking:' /* lines 136-139 */]
export const CHOOSING_RULES: readonly string[] = ['Choosing and opening:' /* lines 142-147 */]
```

GLOBBING_RULES, SEARCH_RESULT_RULES, TAGGING_RULES and ANSWER_RULES follow the same shape. Folder count: system-prompt-sections keeps its 8 files; search-rules holds 6.

## models-role.ts

Per D4.5. build's 54 lines of rules become five constants in system-prompt-sections/role-rules.ts (new), declaration-only, one per run of rules on one subject. Each run is contiguous in today's array, so build joins them in today's order and the text is unchanged: both fixtures hold this section, since it is always sent.

| Constant         | Today's lines | Opens with                                              |
| ---------------- | ------------- | ------------------------------------------------------- |
| EDIT_SCOPE_RULES | 7-14          | You edit one markdown note through the provided tools   |
| CLARIFYING_RULES | 15-21         | If the instruction is ambiguous                         |
| WRITING_RULES    | 22-35         | Adding is not replacing                                 |
| REPORTING_RULES  | 36-45         | Only claim an edit you actually made                    |
| TOOL_CALL_RULES  | 46-58         | Every tool call goes through the tool-calling interface |

build returns `[...EDIT_SCOPE_RULES, ...CLARIFYING_RULES, ...WRITING_RULES, ...REPORTING_RULES, ...TOOL_CALL_RULES, ModelsRole.reach(commands, searchEnabled), SUMMARY_LINE].join('\n')`, where SUMMARY_LINE is today's line 60. CLARIFYING_RULES, not ASKING_RULES, since offering-rules.ts already exports that name. Gain R: a reader looking for the rule on refusals finds TOOL_CALL_RULES by name rather than reading 54 lines. system-prompt-sections holds 9 files.

## skill-section.ts

rules is one subject, each paragraph building on the last, so it is suppressed per D4.5. No text moves.

## system-prompt.test.ts

773 counted lines past D11's 240. It splits along its top-level describes, each new file wrapping its blocks in `describe('the prompt messages')`. No test is dropped, duplicated or changed.

| New file                             | Today's describes, by line                      |
| ------------------------------------ | ----------------------------------------------- |
| system-prompt-fixtures.test.ts       | the release-3 test at 606, and the new fixture  |
| system-prompt-instructions.test.ts   | 59, 165                                         |
| system-prompt-skills.test.ts         | 118, 256                                        |
| system-prompt-commands.test.ts       | 179, 344, 358                                   |
| system-prompt-no-commands.test.ts    | 460, less the release-3 test                    |
| system-prompt-search.test.ts         | 613 with its nested 632, 951                    |
| system-prompt-search-answers.test.ts | 738, under `describe('when search is enabled')` |
| system-prompt-asking.test.ts         | 228, 242, 860                                   |
| system-prompt-context.test.ts        | 965, 995, 1065, 1125                            |

A file still over 240 moves one whole describe to its neighbour. The helpers at today's lines 36 to 57, and withSearch at 614, which the describes at 613 and 738 both use, go to src/testUtils/model/system-prompt-texts.ts, since the repo keeps shared test helpers in testUtils, not in tests folders.
