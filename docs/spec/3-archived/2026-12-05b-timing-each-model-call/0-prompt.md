---
created: 2026-12-05
updated: 2026-12-05
---

# Implementation Prompt

Paste the block below into a fresh session to build this spec.

```text
Build docs/spec/2-active/2026-12-05b-timing-each-model-call: every turn step records how long its provider call took and the tokens it carried, the metadata table summarises the calls, and the transcription call is timed.

Read up front, in order: 1-index.md, 2-requirements.md, 3-decisions.md, 5-design-timing-each-model-call.md and 7-tasks.md. 7-tasks.md sets the four commits. Read 5-design-interfaces.md before commits 1 and 2, 5-design-rendering.md before commit 3, and each unit-tests/ file before the commit that names it. Every decision is resolved; do not reopen any.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before writing code or tests.

Verify before trusting, as read on 2026-12-05:
- TurnRunnerFactory's constructor (src/engine/turn/turn-runner-factory.ts) ends in readMaxIterationsFn, and anEngine (src/testUtils/builders.ts) passes nothing for it. The new nowMsFn goes after it.
- ModelService is constructed only in TurnRunnerFactory.buildTurn.
- SessionSnapshot (src/session/models/session-snapshot.ts) stores entries as plain JSON with no per-field check, so an optional transcriptionMs round-trips. If something validates entry fields, add the field there.
- The panel's HistoryEntry renders a user and an error entry from their text alone, so the new field changes nothing on screen.

The check the suite cannot make: speak one instruction against the real API with a stopwatch running, then copy the transcript. The step's duration should be within a second of the wait, and the utterance should name its transcription time. The rest is in 4-acceptance-criteria.md.

Commit after each of the four commits, with bun run test and bun run lint green. Do not run bun run verify. Never commit a transcript copied from a real vault.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
