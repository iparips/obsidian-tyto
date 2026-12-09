---
created: 2026-12-10
updated: 2026-12-10
---

# Forgetting Earlier Turns: Build Prompt

Hands the build to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-09f-forgetting-earlier-turns, following 7-tasks.md commit by commit, 0 to 8.

Read first: 1-index.md, 2-requirements.md, 3-decisions.md (D1 to D13 are resolved: build them, do not reopen them), 7-tasks.md, design/2-overview.md and design/3-turns.md. Read each other design file and its unit-test file immediately before the commit that needs it: design/7-eval-cases.md for commits 1 and 2, design/6-transcript-and-prompt.md for commits 4 and 5, design/4-levels.md and design/5-abridging-types.md for commits 5 to 8. design/8-docs.md holds each doc's replacement text, applied in the commit 7-tasks.md names; design/9-references.md holds every file:line.

Conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. Load the code-generation and code-unit-tests skills before writing code or tests. Check with bun run test and bun run typecheck, not bun run verify, which reformats the whole repo.

Commit each step to main when it is green, one commit per step. Never push.

Stop after commit 2 and after each of commits 4 to 8. Report what landed and wait: Ilya pushes and runs the Evals workflow on GitHub himself, and tells you when to go on and whether a case regressed. Do not run the eval suite yourself. A follow-up case that regressed names the level that took what it needed: read the earlier turns as sent in that run's transcript before changing the level.

Verify before trusting, read 2026-12-10:
- Nothing is appended to SessionRepository between turns: every appendChatMessage call after EditEngine.runTurn's utterance comes from the running turn. design/3-turns.md rests on it.
- TurnRunnerFactory reads currentTurnNumber after EditEngine appends the utterance (src/engine/turn/turn-runner-factory.ts:94), so a live turn counts itself once it counts turns.
- The release 3 fixture ends on the dictation section with no trailing newline (src/model/prompt/tests/fixtures/release-3-prompt.txt:56-61).
- The test literals design/9-references.md lists are every literal of EvalCase, CaseExpectations, ConversationExpectations and RunRecord; grep for more before commit 1 is called green.

Never commit a transcript or an eval run log: they copy vault content. Evidence goes into the spec as behaviour, per CLAUDE.md.

Where the spec is wrong against the code, say so and fix the spec, rather than building around it.

Once commit 8 is green and its eval run reported, run the code-review skill's Self-Review and report its findings before stopping.
```
