---
created: 2026-12-18
updated: 2026-12-18
---

# Test Coverage: The Prompt (Model)

Tests sit in src/model/prompt/tests: system-prompt-search-off.test.ts and system-prompt-search-off-sections.test.ts, new, plus the fixture test and the search-on cases moved in the commands, skills and asking tests.

## ModelsRole (Model)

### build and searchRules

```text
build(commands, searchEnabled)
  role rules, reach line
  [y] searchEnabled: SEARCH_ON_RULES
  [y] else: SEARCH_OFF_RULES
  [y]   commands allowed: COMMAND_REACH_WITHOUT_SEARCH
  [y]   no commands: no command line
  [y]   SEARCH_OFF_REPLY_RULES
  SUMMARY_LINE
```

- system-prompt-search-off.test.ts: each search-off line by its text, their place between the reach line and the summary line, the command line present and absent, and the search-on lines and their place
- system-prompt-fixtures.test.ts: release-3-prompt.txt holds the search-off rules byte for byte; every-section-prompt.txt holds the search-on lines

Gaps: none.

## CommandSection (Model)

### build

```text
[y] no commands: nothing
rules
[y] searchEnabled: SEARCH_FOR_UNREACHED_NOTE
one line per command
```

- system-prompt-search-off-sections.test.ts: search off leaves out the search line and keeps the command lines
- system-prompt-commands.test.ts: search on tells the model to search only where no command reaches the note

Gaps: none.

## QuestionSection (Model)

### build and commandsOnlyRules

```text
[y] no commands and search off: nothing
[y] searchEnabled: rules
[y] else: commandsOnlyRules
```

- system-prompt-search-off-sections.test.ts: asks only when the instruction is unclear, sends an unreachable note to the search-off reply, names neither choose_note nor a search, keeps the permission and suggestion lines
- system-prompt-commands.test.ts and system-prompt-asking.test.ts: the search-on rules, now built with search on

Gaps: none.

## SkillSection (Model)

### build and rules

```text
[y] no skills: nothing
rules up to the note rules
[y] searchEnabled: searchNoteRules
[y] else: searchOffNoteRules
the remaining lines and the catalogue
```

- system-prompt-search-off-sections.test.ts: the search-off note rules beside the catalogue, the command route, the search-off reply, and neither search-on phrase
- system-prompt-skills.test.ts: the search-on note rules, now built with search on

Gaps: none.

## SystemPrompt (Model)

### build

```text
[y] SkillSection.build(skills, searchEnabled)
[y] CommandSection.build(commands, searchEnabled)
```

- system-prompt-fixtures.test.ts: both fixtures, one per value of searchEnabled

Gaps: none.
