---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Build Prompt

Paste the block into a fresh session to build this spec.

```text
Build docs/spec/2-active/2026-12-05e-totalling-the-turn-wait: each turn's progress header names how long the turn waited on providers and across how many calls, the transcription included, from 10 s.

Read up front, in order: 1-index.md, 2-requirements.md, 3-decisions.md, 5-design-totalling-the-turn-wait.md, 5-design-interfaces.md. Read 6-unit-tests.md before writing each test. Every decision is resolved; do not reopen any.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before writing code or tests.

Build in three commits, each green on its own, as 5-design-interfaces.md groups them:
1. Move withProgressLine and withSpend into ProgressEntries, with no behaviour change.
2. The duration on the call report, the modelCallEnded action, ProgressEntries.withWait and the useEngineEvents subscription.
3. The header: EntryProgress and HistoryTurn.

Verify before trusting, as read on 2026-12-05:
- SessionPanelProps extends both EngineEventPorts and ModelCallPorts, so widening EngineEventPorts needs no props builder change.
- SessionFileStore writes entries through JSON.stringify unfiltered, so a wait on the progress entry survives a restore.

The check the suite cannot make: against a real provider, a slow spoken turn names its wait on desktop and mobile, and keeps it across a restart. The rest is in 4-acceptance-criteria.md.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
