---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Design Prompt

Handover to the session that designs it.

```text
Design docs/spec/2-active/2026-12-09c-refusing-a-missing-argument. This is design only: write no production code and change nothing under src.

Read in order: 1-index.md, 2-requirements.md, 3-decisions.md, 4-acceptance-criteria.md. D1 to D3 are settled; build on them, do not reopen them.

The change: before a tool call is dispatched, the harness checks it against the tool's entry in TOOL_SCHEMAS, for tools offered this turn. A missing required argument, or a required non-list argument of the wrong type, is refused with a reason naming the tool and each argument. Arguments that parse as anything other than an object read as empty.

Load the sdd skill and run its Write Design workflow, plus code-generation before naming anything. Repo conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. The plugin has no logging, so drop design-format.md's Logging section. Nothing reaches the panel beyond an ordinary refusal line, so there is no views section.

Verify before trusting, as read on 2026-12-09:
- ToolDispatcher.refuseWhenNameIsNotOffered checks against every name the catalogue defines, not the set offered this turn. The new check needs the offered set; find where the turn knows it.
- ToolCatalogue.buildParametersWithSkills adds applicable_skills to required in the offered schema only. The check must not refuse for it: the skill gate owns that refusal.
- MistralMapper.parseArgs returns whatever JSON.parse returns, so "null" gives null and ToolCall.argument then throws.
- Refusals from the dispatcher reach RepeatedRefusalCounter through ToolCallExecutor; check that a refusal made before dispatch is counted the same way.

The decision with teeth: where the check sits and how it learns the offered set. It needs the schemas, the set offered this turn, and the exclusions D3 names. Say which class owns it, whether it runs inside ToolDispatcher or ahead of it in ToolCallExecutor, and how the parseArgs change stays inside the model package without a new interface between packages.

Plan the unit tests against src/engine/tests/harness-tools-grep.test.ts, src/engine/tests/repeated-refusal-counter.test.ts and src/model/providers/tests/mistral-mapper.test.ts.

Use bun run test and bun run typecheck, not bun run verify: verify reformats the whole repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
