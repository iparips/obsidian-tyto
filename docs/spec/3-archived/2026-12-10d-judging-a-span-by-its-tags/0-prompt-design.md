---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Design Prompt

Hands the design stage to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-10d-judging-a-span-by-its-tags. This is design only: write no production code and change nothing under src/ or evals/.

Read 2-requirements.md, then decisions/1-index.md and decisions/2-resolved.md, then 4-acceptance-criteria.md, then 9-reviews.md. D1 to D8 are settled with the user: implement them, do not reopen them. Questions the design raises go in a Design section of the decisions folder, stopping for the user where an answer is theirs.

The change: a judgement question greps its reflection tag and a word alternation, reads up to 30 of the notes found in one multi-path read_note call, and never greps a child of a tag it already searched. Grep rows say how many matches fall outside their excerpt, matching tags compares patterns with and without #, and answers end on a count of unread notes and speak to the user as you.

Load the sdd skill and run its Write Design workflow; it ends with the stage review and the build handover. Load code-generation with its TypeScript reference before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, 2-vocabulary.md and 4-the-turn.md. Drop design-format.md's Logging section: production code here has no logger.

Verify before trusting, read 2026-12-10:
- readNote in src/engine/tools/harness-tools-service.ts records pathsReturnedByVault and notesRead, and returns a TextResult with one ProgressLine.
- ToolCall.isLookup (src/model/providers/models/tool-call.ts) treats a repeated read_note as a repeated lookup.
- The batched call cost is 0.5, in src/engine/turn/spending/iteration-counter.ts.
- The search section is absent from release-3-prompt.txt, so its wording changes without re-recording the fixture.

The questions with teeth:
- The multi-path read_note: its schema (paths replacing path, or both), the result text with a header per note and the skipped and unresolved lines, several progress lines from one call, and what a repeated or overlapping path list means for isLookup and the panel.
- The prompt text. Write the changed search-section rules in full: the judgement-question rule, the child-tag and matching-tags exceptions, the outside-the-excerpt rule, the unread count and the you rule. Every existing eval case must still pass.

Secondary: the outside-the-excerpt count on SearchHit, the # comparison in TagReader.findTagsMatching, and the eval case with its given.notes.

Plan unit tests against src/search/tests and src/engine/tools/tests, and src/model/prompt/tests for the prompt text.

Run bun run test and bunx tsc --noEmit to check claims, not bun run verify: verify reformats the repo.

Where the spec is wrong about the code, fix the spec and say so. Do not design around it.
```
