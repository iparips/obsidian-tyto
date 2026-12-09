---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Design Prompt

Spent: the design is written. Kept as the record of what the design session was asked.

```text
Design docs/spec/2-active/2026-12-09-timing-the-model-stream. This is design only: write no production code and change nothing under src.

Read in order: 1-index.md, 2-requirements.md, 3-decisions.md, 4-acceptance-criteria.md. D1 to D3 are settled; build on them. D4 is open and non-blocking: close it in the design, taking the recommendation unless the code argues otherwise.

The change: MistralProvider asks for a streamed reply, assembles it into the ChatTurn it returns today, and times the first token, the first answer token and the output rate. The transcript and the eval summary name them.

Load the sdd skill and follow design-conventions.md, plus code-generation before naming anything. Repo conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. Nothing reaches the panel, so the design has no views section.

Verify before trusting, as read on 2026-12-09:
- ChatProvider.complete returns Promise<Outcome<ChatTurn>>, and the eval suite wraps it in RetryingChatProvider and AccountFailureBreaker. Keeping the interface keeps both unchanged.
- ModelService times each call with nowMsFn either side of complete, and the provider holds no clock.
- MistralMapper.textOf drops any chunk whose type is not text, which is how thinking is excluded today.
- Mistral's stream format, usage placement and tool call deltas, against Mistral's own docs. The assumptions in 3-decisions.md rest on these; correct them where they are wrong.

The decision with teeth: where the times are measured and how they travel. The provider sees the chunks but holds no clock; ModelService holds the clock but sees only the finished turn. Say which owns the timing, whether ChatTurn carries it the way it carries usage, and how ProviderCall gains it without a nullable that needs a comment to explain.

Secondary: the eval summary's medians, D4.

Plan the unit tests against src/model/providers/tests/mistral-provider.test.ts, src/engine/tests/edit-engine-call-timing.test.ts and the transcript and summary tests beside their classes.

Use bun run test and bun run typecheck, not bun run verify: verify reformats the whole repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
