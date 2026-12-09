---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Decisions

## Requirements

### Decisions

### D1: Where is the check made? [resolved]

| Option                                        | Cost                                                            |
|-----------------------------------------------|-----------------------------------------------------------------|
| Once, before dispatch, against TOOL_SCHEMAS   | One place covers every tool, including ones added later         |
| In each tool, where it reads the argument     | Twelve call sites, and the next tool can forget                 |
| ToolCall.argument throws or returns a failure | Changes a widely used method's contract; callers must handle it |

Recommend once, before dispatch: the schema already states what is required, so the check reads it rather than restating it.

Resolved 2026-12-09: once, before dispatch, as recommended.

### D2: Is a wrong type refused too? [resolved]

A required string sent as a number or a list would read as its String() today, as "3" or "a,b".

| Option                         | Cost                                                       |
|--------------------------------|------------------------------------------------------------|
| Refuse a wrong type as well    | Slightly more checking; stricter than today for every tool |
| Refuse only a missing argument | Leaves the same class of bug for a wrong type              |

Recommend refusing both: the type is in the schema beside the required list, and the same few lines check it.

Resolved 2026-12-09: refuse both, as recommended.

### D3: Which schema does the check read, and which refusals keep their wording? [resolved]

Three existing refusals already cover part of the same ground, each with wording the generic one would lose:

- The skill gate refuses a missing applicable_skills, and tells the model to send [] when no skill applies.
- The malformed sources refusal catches a list written out as one string.
- A tool defined but not offered, such as grep_notes with search off, is refused as turned off.

| Option                                                                                                            | Cost                                                               |
|-------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------|
| TOOL_SCHEMAS, offered tools only; applicable_skills left to the skill gate; arrays checked for presence, not type | Every tailored refusal keeps its wording; arrays get less checking |
| The schema as offered, applicable_skills and array types included                                                 | One check covers all; the three tailored messages never fire       |

Recommend the first: the tailored messages tell the model what to send, which a generic "wrong type" does not.

Resolved 2026-12-09: TOOL_SCHEMAS for offered tools only, applicable_skills left to the skill gate, arrays checked for presence only, as recommended.

### Assumptions

- No eval case depends on a model sending an incomplete call that happens to work. If one does, it fails after this change and shows a case that was passing by accident.

## Design

### Assumptions

- The offered set can change mid-turn only for run_command, whose allow-list HarnessToolsService resolves on each read (harness-tools-service.ts:36-38). A run_command that dropped out is skipped by the check and refused by its own branch, so nothing runs unchecked. If another tool becomes live this way, the same holds.
