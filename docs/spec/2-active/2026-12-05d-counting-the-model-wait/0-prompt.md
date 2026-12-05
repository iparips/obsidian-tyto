---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Build Prompt

Paste the block into a fresh session to build this spec.

```text
Build docs/spec/2-active/2026-12-05d-counting-the-model-wait: the panel's pending line counts the seconds of a running provider call or transcription, from 3 s, restarting for each call.

Read up front, in order: 1-index.md, 2-requirements.md, 3-decisions.md, 5-design-counting-the-model-wait.md, 5-design-interfaces.md. Read 6-unit-tests.md before writing each test. Every decision is resolved; do not reopen any.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before writing code or tests.

Build in two commits, each green on its own:
1. The engine and session half: the two publisher callbacks, ModelService publishing them, the modelCalls channel, SessionProgress and the props builder.
2. The view half: useModelCalls, useWaitSeconds, PendingEntry and its threading through SessionPanel and HistoryList, and the 7-the-panel.md line.

Verify before trusting, as read on 2026-12-05:
- turn-runner-factory.ts holds the only ModelService construction, and it has a turnProgressPublisher in scope.
- SessionPanelProps extends each hook's ports interface, so ModelCallPorts joins that list.

The check the suite cannot make: against a real provider, watch a slow call count up on desktop and on mobile. The rest is in 4-acceptance-criteria.md.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
