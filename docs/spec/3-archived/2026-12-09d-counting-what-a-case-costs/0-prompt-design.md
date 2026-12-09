---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Design Prompt

Handover to the session that designs it.

```text
Design docs/spec/2-active/2026-12-09d-counting-what-a-case-costs. This is design only: write no production code and change nothing under src.

Read in order: 1-index.md, 2-requirements.md, 3-decisions.md, 4-acceptance-criteria.md. D1 to D4 are settled; build on them, do not reopen them.

The change: summary.md and results.json report, per case, the median and highest tokens, model calls, tool calls and model time across its runs, refusals by kind, and a cost where a model is priced. To count refusals at all, a refused tool result is marked in the session history by ToolCallExecutor, and the eval suite reads the mark.

Load the sdd skill and run its Write Design workflow, plus code-generation before naming anything. Repo conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. The plugin has no logging, so drop design-format.md's Logging section. Nothing reaches the panel, so there is no views section.

Verify before trusting, as read on 2026-12-09:
- ToolCallExecutor records a refusal in two places: refuse, for its own refusals, and the branch appending a dispatcher outcome. Both use ChatMessage.toolCallResult.
- ChatMessage has a private constructor and four factories; session-snapshot.ts rebuilds a tool result through toolCallResult. The mark is not stored in session.json here: 2026-12-09f-forgetting-earlier-turns adds that.
- TrajectoryReader pairs each call with its result by call id; RunRecord.providerCalls holds every step's call, a failed one with usage null.
- SummaryMarkdown is 128 lines today, past the 120 limit before any change.

The decision with teeth: how the mark travels. It sets a field on a model-package type from the engine and is read in the eval suite. Say how ChatMessage carries it without a boolean parameter callers can get wrong, and whether RecordedToolCall gains it or the suite reads the history itself.

Secondary: where per-case spend is computed, so SummaryMarkdown and ResultsJson share it rather than each summing providerCalls, and how SummaryMarkdown sheds lines to make room.

Plan the unit tests against src/testUtils/evals/page/tests/, src/testUtils/evals/report/tests/case-tally.test.ts and the ToolCallExecutor cases under src/engine/tests.

Use bun run test and bun run typecheck, not bun run verify: verify reformats the whole repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
