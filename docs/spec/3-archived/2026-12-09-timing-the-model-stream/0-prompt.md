---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Build Prompt

Paste the block into a fresh session to build this spec.

```text
Build docs/spec/2-active/2026-12-09-timing-the-model-stream: MistralProvider streams each chat reply, a per-call ReplyStopwatch times it, and the transcript and eval summary name the figures.

Read up front: 2-requirements.md, 3-decisions.md, 5-design-timing-the-stream.md, 7-tasks-build-order.md. Then, before each commit, the interfaces, rendering and unit-tests files that commit names.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md. Load the code-generation and code-unit-tests skills before writing code or tests. Use bun run test and bun run typecheck while building, not bun run verify: verify reformats the whole repo.

Verify before trusting, as read on 2026-12-09:
- The engine/turn root already holds 11 files against a limit of 10. The design adds ReplyStopwatch there; say if you would rather split the folder first, but as its own commit.

End to end, after commit 2, with a real key: run a spoken turn on desktop and copy the transcript. The edit lands, the summary reads in full, and the Call line still names its tokens. If it does not, the stream's shape differs from the design: stop and fix the design, since commits 3 to 5 build on it. The rest of 4-acceptance-criteria.md runs once the build is done, including iOS and Android.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
