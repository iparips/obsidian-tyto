---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Requirements

## Motivation

In run 3 of challenges-last-month, in the eval run of 2026-12-08T23-23-00Z, the model sent grep_notes with a list of paths and no pattern. The harness grepped 32 notes for the word "undefined", found nothing, and reported that nothing matched. The model took that as an answer about the notes, not as a mistake in its call.

ToolCall.argument (Model) turns an absent value into a string with String(value), so a missing argument reaches the tool as "undefined". Ten call sites in engine read a required argument this way, across the search, date, answer, question, command, open, read, choose and skill tools. Two more in LoadedSkills (Session) read load_skill's name to draw the transcript, where "undefined" finds no skill and does no harm. Any of them can run on the same wrong value.

A refusal costs the model one step and tells it what to send. A run on "undefined" costs the same step and tells it something false. The search-by-date work (2026-12-09e-searching-by-date) adds arguments to grep_notes, so this goes in first.

## In Scope

- A call missing an argument its schema lists as required is refused before it runs, with a reason naming the tool and each missing argument (D1). The schema is the tool's entry in TOOL_SCHEMAS (Engine), for tools offered this turn; a tool defined but not offered keeps its current refusal (D3).
- applicable_skills is left to the skill gate, which already tells the model to send [] when no skill applies. A required list is checked for presence, not type, so the malformed sources refusal keeps catching a list sent as one string.
- The same holds for a required argument sent with the wrong type, such as a number where the schema says string (D2).
- The refusal is an ordinary refusal: it shows in the panel's steps list, and RepeatedRefusalCounter (Engine) counts it, so a model that repeats the same incomplete call twice ends the turn stuck.
- MistralMapper.parseArgs (Model) reads unparseable arguments as an empty object. Arguments that parse but are not an object, such as null or a list, are read the same way, since null today throws when a tool reads it. The check then refuses the call for every required argument.
- A tool with no required arguments, such as list_tags, is never refused by this check.
- Optional arguments are unchanged: absent stays absent, as ToolCall.optionalArgument (Model) already reads them.

## Out Of Scope

- Enum values, such as position or sort. Each tool already handles an unknown value its own way.
- The checks that already exist per tool: NoteOperationParser (Engine) for the edit tools, the malformed sources refusal, and choose_note's empty paths. They stay, and the general check runs before them.
- ToolCall.argument's String(value). Once the check runs first, no tool runs on an absent required argument; LoadedSkills may still read one when drawing the transcript.

## Steps To Replicate

1. Run challenges-last-month on deepseek-v4-1-flash-1017 at low effort, five runs.
2. In any run's transcript, find a grep_notes call carrying paths and no pattern.
3. The harness line begins "Grepped - undefined in 32 named notes", then says nothing matched.

The model chooses whether to make the call, so a run may not reproduce it. The unit test is the reliable reproduction: a grep_notes call with no pattern reaches NoteGrep (Search) with the pattern "undefined".

## Scenarios

### A missing required argument is refused

- Given a grep_notes call with paths and no pattern
- When the harness runs it
- Then it is refused with a reason naming grep_notes and pattern
- And no note is read

### A complete call runs as before

- Given a vault with no skills, and a grep_notes call with a pattern and no paths
- When the harness runs it
- Then it greps the whole vault for that pattern, and nothing is refused

### An unparseable call names every required argument

- Given a vault with no skills, and a grep_notes call whose arguments are not valid JSON
- When the harness runs it
- Then it is refused with a reason naming grep_notes and pattern

## References

### Task

- src/model/providers/models/tool-call.ts - open first: argument, the String(value) that makes "undefined", and optionalArgument beside it
- src/engine/tools/tool-schemas.ts - the required list each check reads
- src/engine/tool-dispatcher.ts - refuseWhenNameIsNotOffered, the existing check before dispatch, which reads every name the catalogue defines; and the malformed sources refusal
- src/engine/skill-gating/skill-declaration-outcome.ts - the skill gate's own refusal for a missing applicable_skills
- src/engine/turn/tool-call-executor.ts - where refusals are recorded and counted
- src/model/providers/mistral-mapper.ts - parseArgs, which turns bad JSON into an empty object

### Architecture

- [docs/developer/architecture/4-the-turn.md](../../../developer/architecture/4-the-turn.md) - open when placing a new file: Engine's Folders
