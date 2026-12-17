---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: The Prompt

Every test builds the prompt through systemPromptText in src/testUtils/model/system-prompt-texts.ts, as the files already do. Search on, every assertion the files make today still holds.

## ModelsRole

### build

Tests in src/model/prompt/tests/system-prompt-no-commands.test.ts, under a new "when search is off" describe, and src/model/prompt/tests/system-prompt-commands.test.ts, under "when the vault allows commands".

```text
lines = role rules, reach line
if not searchEnabled:
  lines += SEARCH_OFF_RULES
  if commands: lines += COMMAND_REACH_WITHOUT_SEARCH
  lines += SEARCH_OFF_REPLY_RULES
lines += SUMMARY_LINE
```

```text
search off, no commands
  says searching the vault is turned off
  says a request about other notes, or naming another note, needs search
  gives the reply naming Search the vault to answer questions
  gives the link as [Tyto's settings](obsidian://tyto-settings)
  tells the model dictation and edits to this note need no search
  states the search-off rules after the reach line and before the summary line
  leaves out the line about a listed command
search off, commands allowed
  states the same search-off rules after the widened reach line
  says a note a listed command opens needs no search
search on
  says nothing about search being turned off, with or without commands
```

## CommandSection

### build

Tests in system-prompt-commands.test.ts, under "when the vault allows commands".

```text
if no commands: nothing
rules lines, then SEARCH_FOR_UNREACHED_NOTE if searchEnabled, then one line per command
```

```text
commands allowed
  search on
    tells the model to search only when no command reaches the note
  search off
    leaves out the search line
    still lists one line per command
```

## QuestionSection

### build

Tests in system-prompt-commands.test.ts, under "when the vault allows commands".

```text
if no commands and search off: nothing
searchEnabled ? rules : commandsOnlyRules
```

```text
commands allowed, search off
  tells the model to ask only when the instruction itself is unclear
  says a note no listed command opens gets the search-off reply, not a question
  names neither choose_note nor a search
  keeps never asking permission, and offering suggestions
commands allowed, search on
  tells the model to ask only when no command and no search resolves the instruction
```

## SkillSection

### rules

Tests in src/model/prompt/tests/system-prompt-skills.test.ts.

```text
rules lines up to the note rules
searchEnabled ? searchNoteRules : searchOffNoteRules
the remaining lines and reachRules, as today
```

```text
skills defined, search off
  tells the model to reach the skill's note with a listed command where one opens it
  says reaching it otherwise needs search, so give the search-off reply
  says nothing of a search built on a guess, or of a searched path the user picks
skills defined, search on
  keeps the search note rules
```

## SystemPrompt

### build

Tests in src/model/prompt/tests/system-prompt-fixtures.test.ts.

```text
release 3 prompt: no commands, no search, no skills
  produces the re-recorded release-3-prompt.txt
every section on
  produces every-section-prompt.txt unchanged
```

## Existing Tests That Move To Search On

Each asserts search text with search off, which the change removes. Each gains search on and keeps its assertion:

- system-prompt-commands.test.ts:129, :143 and :160, by passing `[]` and `true` after the catalogue
- system-prompt-commands.test.ts:47, whose prompt has search off, compares against `SkillSection.rules(false)`
- system-prompt-skills.test.ts:48 and :84, by passing `true` after the catalogue
- system-prompt-asking.test.ts:117, by a withCommands variant that turns search on
