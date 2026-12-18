---
created: 2026-12-18
updated: 2026-12-18
---

# Prompt Changes With Search Off, And On

Search off, four sections and one tool description change. Search on, ModelsRole gains one statement that search is now on, so an earlier search-off reply in the history does not hold the model back. Every other section and tool description keeps today's text byte for byte.

| Section or tool                   | Search off, no commands               | Search off, commands allowed                                       |
| --------------------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| ModelsRole (Model)                | Reach line, then the search-off rules | Widened reach line, then the search-off rules and the command line |
| CommandSection (Model)            | Absent, as today                      | Today's rules without the search line                              |
| QuestionSection (Model)           | Absent, as today                      | The commands-only rules                                            |
| SkillSection (Model), with skills | The search-off note rules             | The search-off note rules                                          |
| ask_user description (Engine)     | Not offered, as today                 | The without-search description                                     |

## The Search Rules In ModelsRole

New constants in src/model/prompt/system-prompt-sections/role-rules.ts. ModelsRole.build (Model) spreads them straight after the reach line, before SUMMARY_LINE: the search-off rules when search is off, SEARCH_ON_RULES when it is on.

```typescript
// role-rules.ts
export const SEARCH_OFF_RULES: readonly string[] = [ // new
  'Searching the vault is turned off.',
  'A request needs search when it asks about notes other than this one, or names',
  'another note to edit or open.',
]

// Stated only where commands are allowed, after SEARCH_OFF_RULES.
export const COMMAND_REACH_WITHOUT_SEARCH = // new
  'A note a listed command opens needs no search: run the command as usual.'

export const SEARCH_OFF_REPLY_RULES: readonly string[] = [ // new
  'Do not attempt a request that needs search, and do not answer it from this note.',
  'Reply instead: "Searching your vault is turned off. Turn on Search the vault to',
  'answer questions in [Tyto\'s settings](obsidian://tyto-settings), then ask again."',
  'Write the link exactly as given.',
  'Dictated content and edits to this note need no search: carry them out as usual,',
  'and say nothing about search.',
]

// Search is read live each step, so a conversation can hold a
// search-off reply from before the user turned it on.
export const SEARCH_ON_RULES: readonly string[] = [ // new
  'Searching the vault is turned on. Where an earlier reply in this conversation said',
  'it was off, the user has since turned it on: search as usual.',
]
```

```typescript
// models-role.ts
export class ModelsRole {
  static build(commands: readonly AllowedObsidianCommand[], searchEnabled: boolean): string {} // spreads ModelsRole.searchRules after the reach line
}
```

ModelsRole.searchRules is private: with search on it returns SEARCH_ON_RULES; off, it returns SEARCH_OFF_RULES, COMMAND_REACH_WITHOUT_SEARCH where commands are allowed, then SEARCH_OFF_REPLY_RULES. The reach line itself does not change.

## CommandSection Drops Its Search Line

The last line of CommandSection.rules (Model), "Search for the note only when no listed command reaches it, then open what you found.", moves out to a constant and is appended only with search on. The joined text with search on is unchanged.

```typescript
// command-section.ts
const SEARCH_FOR_UNREACHED_NOTE = // new, moved out of CommandSection.rules
  'Search for the note only when no listed command reaches it, then open what you found.'

export class CommandSection {
  static build(commands: readonly AllowedObsidianCommand[], searchEnabled: boolean): string[] {} // gains searchEnabled
}
```

## QuestionSection With Commands Only

QuestionSection.build (Model) already returns nothing when neither route exists, so search off here always means commands are allowed. It returns QuestionSection.rules, body unchanged, with search on, and a new private QuestionSection.commandsOnlyRules with search off:

```text
You can ask the user one question and act on their answer in the same turn.
Ask only when the instruction itself is unclear. A note no listed command opens
is not a reason to ask: it needs search, so give the search-off reply instead.
Never ask permission to do what the user already asked for. They said what they
wanted; carry it out.
Offer suggestions when the answer is not a note, so the user picks rather than types.
```

## SkillSection's Note Rules

SkillSection.rules (Model) holds seven lines about searching for a skill's note, from "A skill knows where its notes live" to "for.". They move byte for byte into a private SkillSection.searchNoteRules, spread where they stood with search on. With search off, a private SkillSection.searchOffNoteRules stands in their place:

```text
The skill names the note it wants. Reach it with a listed command where one
opens it. Where none does, reaching it needs search, which is turned off: give
the search-off reply above.
```

```typescript
// skill-section.ts
export class SkillSection {
  static build(skills: readonly Skill[], searchEnabled: boolean): string[] {} // gains searchEnabled
  static rules(searchEnabled: boolean): string {} // gains searchEnabled; the eslint-disable line above it stays
}
```

SystemPrompt.build (Model) keeps its signature. It passes searchEnabled to ModelsRole.build as today, and newly to SkillSection.build and CommandSection.build. The section order does not change.

## The ask_user Description

ask_user is offered with commands and search off, and its description says "a search found nothing" and "search, then offer them with choose_note". A second schema, differing only in description, replaces it there.

```typescript
// ask-user-tool-schema.ts
export const ASK_USER_WITHOUT_SEARCH_SCHEMA: ToolSchema = { // new
  ...ASK_USER_SCHEMA,
  description:
    'Ask the user one question and act on their answer in this same turn. Use it only when the instruction itself is unclear. A note no listed command opens is not unclear: searching the vault is turned off, so say that rather than asking.',
}
```

ToolCatalogue.buildSchemas (Engine) maps each offered schema through a new private ToolCatalogue.describeForSearch(schema, searchEnabled) before the existing skills map. It returns ASK_USER_WITHOUT_SEARCH_SCHEMA for ask_user with search off, and the schema unchanged otherwise. The applicable_skills map is unaffected: ask_user is not in GUARDED_TOOLS.
