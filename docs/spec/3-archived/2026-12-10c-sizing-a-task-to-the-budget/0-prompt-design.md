---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Design Prompt

Hands the design stage to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-10c-sizing-a-task-to-the-budget. This is design only: write no production code and change nothing under src/.

Read 2-requirements.md, then 3-decisions.md, then 4-acceptance-criteria.md, then 9-reviews.md. D1 to D5 are settled with the user: implement them, do not reopen them. The design questions below are yours to close in the Design section of 3-decisions.md, stopping for the user where an answer is theirs.

The change: the budget message asks the model to size each task, to ask before starting one that clearly will not fit, and to name the Turn step budget setting and a number when it suggests raising it. A turn that runs out gets one tools-off request for a summary, which ends the turn above a shortened harness line and is what the next turn's history keeps.

Load the sdd skill and run its Write Design workflow; it ends with the stage review and the build handover. Load code-generation with its TypeScript reference before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, 2-vocabulary.md and 4-the-turn.md. Drop design-format.md's Logging section: production code here has no logger.

2026-12-10-closing-the-package-cycles has just moved files between src/engine, src/session and src/model. Read paths as the tree stands, not as the spec quotes them.

Verify before trusting, read 2026-12-10:
- ModelService.askModel always sends the tool schemas, and ChatProvider.complete takes no tool choice.
- The exhausted ending stores no reply, so the abridged history writes a fixed line for it (src/model/history/abridged-text.ts).
- The budget message is not in release-3-prompt.txt, so its wording changes without re-recording the fixture. Confirm before relying on it.
- Mistral accepts tool_choice none with tools listed. Unverified; only a live call settles it.

The questions with teeth:
- The prompt text. Write the new budget and running-low lines in full, for search and edit turns, and say what keeps a cheap model from asking on turns that fit. Every eval case must pass with no budget suggestion.
- The exhaustion summary as a turn step: how the runner makes the tools-off request after the loop, how the ending carries the model's words and the harness line, how the transcript and panel show it, and what happens when that request fails or is cancelled.

Secondary: the stored summary replacing the fixed history line, the one new eval case, and the four docs In Scope names.

Plan unit tests against src/model/prompt/tests/budget-message.test.ts for the budget text, and src/engine/tests/conversation-turn-runner-endings.test.ts for exhaustion.

Run bun run test and bunx tsc --noEmit to check claims, not bun run verify: verify reformats the repo.

Where the spec is wrong about the code, fix the spec and say so. Do not design around it.
```
