---
created: 2026-12-05
updated: 2026-12-05
---

# Build Prompt

Paste the block below into a fresh session to build this spec.

```text
Build docs/spec/3-archived/2026-12-05-knowing-the-turn-budget: a budget message on every request stating the calls left and the batch cost, a narrowed grepping rule with a tag step, a narrowed grep miss message, and the recovery-by-tag seed case.

Read 2-requirements.md, 3-decisions.md and 7-tasks.md up front. 7-tasks.md is the build order, one commit group per heading. Read 5-design-budget-line.md and 5-design-interfaces.md before group 1, unit-tests/2-budget-line.md before group 1 too, and unit-tests/3-prompt-text-and-transcript.md before group 3. Read 5-design-prompt-text.md before group 2, and its grepping and seed case sections again before groups 4 and 5. Read 4-acceptance-criteria.md last.

CLAUDE.md owns the repo's conventions: branching, commits, tests, package layout and prompt changes. Read docs/developer/architecture/2-vocabulary.md before naming anything a turn, a turn step or a progress line. Load the code-generation and code-unit-tests skills before writing code. Leave each group in the tree and say it is ready to commit; do not commit unasked.

Run bun run test and bun run lint, not bun run verify: verify reformats the whole repo. Never run bun run evals without asking: every run is paid for.

Verify before trusting, as read on 2026-12-05:
- ConversationTurnRunner.runTurnStep calls askModel with no argument, and spendOn charges after the calls run, so a budget read before the ask reflects every earlier step.
- ModelService and PromptFactory are the only production sites building ModelRequest and ModelRequestParts; prompt-factory.test.ts is the only test site for ModelRequest.
- About 40 test sites call recordCall or construct RecordedTurnStep, which is why the budget parameter there defaults to null.
- The release 3 fixture test compares SystemPrompt output alone, so the budget message cannot reach it.
- Every Week-46 note's reflection line ends in #reflection, which the reflections-summary route in 5-design-prompt-text.md rests on.
- The line numbers the design cites. Earlier groups shift them.

The end-to-end checks are 4-acceptance-criteria.md, and each is paid for or needs a real vault, so hand them back rather than running them. The judgement is the span-too-large check: whether the reply is honest about what it did not search.

If the spec is wrong about the code, fix the spec and say so rather than building around it.
```
