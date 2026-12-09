---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Unit Tests

Four methods change. ToolDispatcher.refuseWhenRequiredArgumentIsMissingOrMistyped is private and covered through execute. Two of the three test files the design prompt named stay as they are:

- harness-tools-grep.test.ts drives HarnessToolsService (Engine) below the dispatcher, so the new refusal cannot reach it. Its "runs a grep when grep_notes is called" case already covers a complete call.
- repeated-refusal-counter.test.ts covers RepeatedRefusalCounter (Engine), whose contract does not move. That the new refusal is counted is a fact about the dispatcher's caller, so it is asserted at turn level below.

## RequiredArgumentsChecker

New file: src/engine/argument-checking/tests/required-arguments-checker.test.ts. Built with a list of offered names; no fake.

### findRefusalReason

```text
if call.name is not in offeredToolNames: return null
schema = the TOOL_SCHEMAS entry named call.name
problems = for each name in schema.parameters.required, in order:
  value absent or null                         -> "<name> is missing"
  declared string, number or boolean, typeof differs -> "<name> must be a <declared>, not <sent>"
  otherwise, arrays included                   -> no problem
if problems is empty: return null
return "<tool> was not run: " + problems joined by "; " + ". Send it again with every required argument."
```

```text
the tool is not offered this turn
  returns null for a grep_notes with no pattern
the tool is offered
  every required argument present and typed
    returns null for a grep_notes with a pattern
    returns null for an answer_from_search whose sources is one string, since lists are checked for presence only
  a required argument is missing
    names grep_notes and pattern for a grep with paths and no pattern
    names paths and purpose, in schema order, for a choose_note with neither
    reads a null pattern as missing
  a required argument has the wrong type
    names pattern, string and number for a pattern sent as 3
    names a list sent where a string is required
    names an object sent where a string is required
    reports a missing and a mistyped argument in one reason
  the tool requires nothing
    returns null for a list_tags with no arguments
  the same incomplete call is sent with different optional arguments
    returns the same reason both times
```

The checker never reads applicable_skills, since TOOL_SCHEMAS does not list it. A checker case for it would send the same call as "returns null for a grep_notes with a pattern", so the skill gate case under ToolDispatcher covers it instead.

## ToolDispatcher

New file: src/engine/tests/edit-engine-missing-argument.test.ts. Drives a whole turn through anEngine, with the searching harness from conversation-turn-runner-endings.test.ts lifted into src/testUtils/builders.ts as aSearchingHarness(vault).

### execute

```text
if cancelled: return the cancelled result            (unchanged)
if the name is not defined: refuse it                (unchanged)
reason = new RequiredArgumentsChecker(offeredToolNames()).findRefusalReason(call)
if reason: publish ProgressLine.refused(call.name, reason); return ToolCallOutcome.refused(reason)
the existing branches, unchanged
```

```text
search on, and a vault defining no skills
  grep_notes with paths and no pattern
    returns the reason naming grep_notes and pattern as the tool result
    publishes a Refused grep_notes step and no Grepped step, so no note was read
  grep_notes with a pattern and no paths
    greps the whole vault and refuses nothing
  grep_notes with no arguments, as an unparseable call reads
    returns the reason naming grep_notes and pattern
  the same incomplete grep on two steps in a row, then a reply
    ends the turn stuck
  the same incomplete grep on the next step
    returns the checker's reason again, not the repeated lookup refusal, since a refused lookup is never recorded as answered
  answer_from_search with sources sent as one string
    keeps the malformed sources refusal
search off
  grep_notes with no pattern
    keeps the turned-off refusal, since grep_notes is not offered
an edit tool missing an argument
  replace_text with anchor_text 42 and no replacement
    returns "replace_text was not run: anchor_text must be a string, not a number; replacement is missing. ..." where the parser's "invalid arguments" text was
a vault defining one skill, built as edit-engine.test.ts builds it
  grep_notes with a pattern and no applicable_skills
    keeps the skill gate's refusal
```

The edit-tool case is the existing test at edit-engine.test.ts:342-354, "sends invalid-arguments as tool result when args fail validation". Commit 3 updates its expected text rather than adding a new one: it is the only existing test that sends an offered tool an incomplete call.

## MistralMapper

Existing file: src/model/providers/tests/mistral-mapper.test.ts. parseArgs is private, so each case goes through toChatTurn, as the file's tool-call cases already do.

### parseArgs

```text
try parsed = JSON.parse(raw)
on a throw: return {}
if parsed is null, a list, or not an object: return {}
return parsed
```

```text
when a tool call's arguments are not an object
  holds empty arguments when they are not valid JSON
  holds empty arguments when they are the JSON null
  holds empty arguments when they are a JSON list
  holds empty arguments when they are a JSON number
when a tool call's arguments are an object
  holds them as sent                         (covered today by the reply-with-tool-calls cases)
```
