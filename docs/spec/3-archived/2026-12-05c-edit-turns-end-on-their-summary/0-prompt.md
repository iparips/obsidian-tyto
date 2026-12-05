---
created: 2026-12-05
updated: 2026-12-05
---

# Implementation Prompt

Paste the block below into a fresh session to build this spec.

```text
Build docs/spec/2-active/2026-12-05c-edit-turns-end-on-their-summary: a turn that applied an edit ends on its plain text reply, and glob or grep hits under the skills folder stop counting as the turn's search results.

Read up front, in order: 1-index.md, 2-requirements.md, 3-decisions.md, 5-design-edit-turns-end-on-their-summary.md. Read 6-unit-tests.md before writing each test. Every decision is resolved; do not reopen any. 0-prompt-design.md is the spent design handover: skip it.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before writing code or tests.

Build in two commits, each green on its own:
1. SkillsFolder, the SearchToolsService parameter and the engine-factory wiring.
2. The SearchAnswerVerdict parameter, the endTextReply call, and the 4-the-turn.md paragraph.

Verify before trusting, as read on 2026-12-05:
- endTextReply in src/engine/turn/conversation-turn-runner.ts is the only production caller of SearchAnswerVerdict.onReply.
- src/wiring/engine-factory.ts is the only production construction of SearchToolsService. Test sites, src/testUtils/builders.ts among them, rely on the new parameter's default.

The check the suite cannot make: against a real vault and API key, dictate an entry that a journal-style skill handles, copy the transcript, and confirm it has no answer_from_search correction step. The rest is in 4-acceptance-criteria.md.

Commit after each of the two commits, with bun run test and bun run lint green. Do not run bun run verify. Never commit a transcript copied from a real vault.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
