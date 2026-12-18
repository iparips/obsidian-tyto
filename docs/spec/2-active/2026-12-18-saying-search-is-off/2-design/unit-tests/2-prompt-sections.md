---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: The Prompt Sections

## ModelsRole (Model)

### build

Tests in src/model/prompt/tests/system-prompt-search-off.test.ts (new). The build moved them out of system-prompt-no-commands.test.ts and system-prompt-commands.test.ts, which sit at the 120-line lint limit.

```text
lines = role rules, reach line
if searchEnabled: lines += SEARCH_ON_RULES
else: lines += SEARCH_OFF_RULES, COMMAND_REACH_WITHOUT_SEARCH if commands, SEARCH_OFF_REPLY_RULES
lines += SUMMARY_LINE
```

```text
search off, no commands
  says searching the vault is turned off
  says a request about other notes, or naming another note, needs search
  gives the reply naming Search the vault to answer questions
  gives the link as [Tyto's settings](obsidian://tyto-settings)
  tells the model a question about this note is answered from it, writing nothing
  tells the model dictation and edits to this note need no search
  states the search-off rules after the reach line and before the summary line
  leaves out the line about a listed command
search off, commands allowed
  states the same search-off rules after the widened reach line
  says a note a listed command opens needs no search
search on
  says search is on and an earlier search-off reply is out of date, after the widened reach line
  gives no search-off reply, with or without commands
```

## CommandSection (Model)

### build

Tests in src/model/prompt/tests/system-prompt-search-off-sections.test.ts (new), for the same reason. The search-on cases are the existing ones in system-prompt-commands.test.ts.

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

## QuestionSection (Model)

### build

Tests in src/model/prompt/tests/system-prompt-search-off-sections.test.ts (new), for the same reason. The search-on cases are the existing ones in system-prompt-commands.test.ts.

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
