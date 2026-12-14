---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Model

## SystemPrompt

### build

Test file: src/model/prompt/tests/system-prompt-fixtures.test.ts (new).

```text
build(chain, commands, skills, searchEnabled)
  joins ModelsRole, dictation, earlier turns, instructions, skills, commands, search, question
```

```text
every section on: one AGENTS.md, two commands, two skills, search enabled
  produces the every-section fixture byte for byte
nothing on
  produces the release 3 fixture byte for byte (moved, unchanged)
```

The every-section test is green against today's code before search-section.ts changes. It is the only guard on the search, skill and command text.

## ModelsRole

### build

No new cases. Both fixtures hold its whole text, since it is always sent, so a byte moved by the split fails them.

## SearchSection

### rules

No new test: the every-section fixture covers every byte, and system-prompt-search.test.ts and system-prompt-search-answers.test.ts keep their toContain cases.

## MistralProvider

### complete, buildPayload and failureOf

Test files: src/model/providers/tests/mistral-provider.test.ts and mistral-provider-stream.test.ts (split from today's one file). No new cases.

```text
complete(messages, offered, signal?, listener?)
  payload = buildPayload(messages, offered)
  request('chat', '/chat/completions', payload) -> relay a failure, else the turn
request's catch: failureOf(step, error)
  abort -> cancelled(step)
  else  -> failure(step, "request failed: ...")
```

Today's describes already reach each branch: reasoning effort set and unset, tool choice, a dropped empty message, non-2xx, cancelled before and mid-stream, a broken stream.

## OfferedTools

### of

Test file: src/model/providers/tests/offered-tools.test.ts (new).

```text
of(schemas, choice = 'auto') -> OfferedTools(schemas, choice)
```

```text
no choice given
  offers the schemas as callable
'none' given
  lists the schemas with none callable
```

## ModelCapabilities

### hasCommands and definesSkills

Test file: src/model/tests/model-capabilities.test.ts (new). hasCommands moves from ModelRequest, whose prompt tests reached it only through the prompt.

```text
no commands
  hasCommands is false
a command
  hasCommands is true
no skills
  definesSkills is false
a skill
  definesSkills is true
```

## HarnessToolsService.buildCapabilities and ToolCatalogue.offer

Test files: harness-tools-service's existing tests and tool-catalogue.test.ts. buildCapabilities replaces getToolCallSchemas, so its cases are today's schema cases, reached through offeredSchemasOf. One new case in tool-catalogue.test.ts: offer with 'none' carries the choice beside the same schemas.

## ChatProvider.complete Callers And Forwarders

Per method, with its test file, in [5-callers.md](5-callers.md).

## CalendarSpan

### describe, with nameOf and weeksOf

Test file: src/model/tests/relative-date-resolver.test.ts. No new cases: its month, year and rolling cases assert describe's whole text, one per branch of nameOf, and the year case is weeksOf's blank branch.

## RelativeDateResolver

### resolve

Test file: src/model/tests/relative-date-resolver.test.ts. No new cases. Its helper at line 26 narrows by `kind !== 'unresolved'` in place of hasFailed. UnresolvedDate moves file with no change, so its cases are the resolver's refusals, already there.

## ResolvedDate, CalendarSpan And UnresolvedDate

### hasFailed (deleted)

No test. Deleting an untested method nothing calls is what closes the coverage findings on two of them.
