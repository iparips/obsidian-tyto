---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Build Prompt

Handover to the session that builds it.

```text
Build docs/spec/2-active/2026-12-09c-refusing-a-missing-argument: refuse a tool call missing a required argument, or sending one of the wrong type, before it runs.

Read up front: 1-index.md, 2-requirements.md, 3-decisions.md, 5-design-refusing-a-missing-argument.md, 7-tasks.md. Read 5-design-interfaces.md before commit 2, and the matching section of 6-unit-tests.md before each commit's tests.

Conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. Load the code-generation and code-unit-tests skills before writing code or tests. Use bun run test and bun run typecheck, not bun run verify: verify reformats the whole repo.

Verify before trusting, as read on 2026-12-09:
- ToolDispatcher.offeredToolNames still reads HarnessToolsService.getToolCallSchemas(turnRepository.definesSkills()).
- edit-engine.test.ts:342-354 is still the only existing test sending an offered tool an incomplete call. Run the suite after wiring the check and read every failure before changing its expectation.
- engine/tools still holds ten files, which is why the checker gets its own folder.

The end-to-end check is in 4-acceptance-criteria.md and needs a real model; say whether you ran it.

If the spec is wrong about the code, fix the spec and say so rather than building around it.

Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
