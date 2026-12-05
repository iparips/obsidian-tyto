---
created: 2026-12-05
updated: 2026-12-05
---

# Design Prompt

Paste the block below into a fresh session to design this spec.

```text
Design docs/spec/3-archived/2026-12-05-knowing-the-turn-budget. This is design only: write no production code and change nothing under src/.

Read 1-index.md, 2-requirements.md, 3-decisions.md and 4-acceptance-criteria.md, in that order. D1, D2 and D3 are decided. D1: the budget sits beside the date, as a live count rebuilt for every request. D2: a question carrying the notes' own word greps the whole span in one call for the word, its near forms and its synonyms, and is answered from that grep. D3: before any topic grep, once per turn, the model lists the tags and adds the relevant ones, a hierarchy branch as its prefix, to the grep. Read the decisions file for why.

The change: every request states, beside the date, the calls left of the turn's allowance and the batch cost, and the same line tells the model to answer from what it has once the turn runs low. The grepping rule narrows so a question carrying the notes' own word is answered from one grep of the word and its synonyms. Before any topic grep, the model lists the vault's tags once per turn and adds the relevant ones to the pattern.

Load the sdd skill and follow references/design-conventions.md, plus CLAUDE.md, docs/developer/architecture/1-overview.md and docs/developer/architecture/5-asking-the-model.md. Drop the logging section: nothing here logs. Read docs/developer/architecture/2-vocabulary.md before naming anything a turn, a turn step or a progress line.

Verify before trusting, as read on 2026-12-05:
- IterationCounter (src/engine/turn/spending/iteration-counter.ts) holds DEFAULT_MAX_ITERATIONS 20, BATCHED_CALL_COST 0.5 and WARN_AT_REMAINING 3, and justRanLow() returns true once.
- ConversationTurnRunner.spendOn publishes the warning through turnProgressPublisher.runningLowFn only; nothing reaches the model's history.
- TurnRunnerFactory.buildTurn passes no maxIterations, so every turn has 20.
- ModelService builds every request from a ModelRequest (src/model/model-request.ts) that carries no allowance; the counter lives in TurnSpend, which ModelService never sees.
- DateMessage.build (src/model/prompt/date-message.ts) builds a system message sent after the history on every request.
- The release 3 fixture test compares the system prompt alone, so the date message is outside it.
- list_tags is offered through TOOL_SCHEMAS (src/engine/tools/tool-schemas.ts) only when search is enabled, and its filter matches any tag containing the text. Check both.
- The search section already tells the model to list tags before suggesting one; the new tag step must sit beside that rule without contradicting it.

The question with teeth is how the count reaches DateMessage (Model): ModelRequest carries no allowance and ModelService never sees TurnSpend. Say how the remaining count travels from IterationCounter to the request without ModelService reaching into the turn's spending. Then say what the transcript records, since it cites the date message by version and the message now changes every turn step; a run log is read from the transcript.

Second: the prompt text itself. Write the exact lines for the budget statement, the narrowed grepping rule and the tag step in the design, since they are the behaviour. Keep reflections-summary's route working. Name the tag-only seed case: its utterance, the tagged notes it rests on, and its decoys.

Plan unit tests beside src/engine/tests/iteration-counter.test.ts, src/engine/tests/conversation-turn-runner-answer-correction.test.ts and src/model/prompt/tests. The release 3 fixture test must stay green: D1 keeps the budget out of the system prompt. Run bun run test and bun run lint, not bun run verify: verify reformats the whole repo.

Never run bun run evals with MISTRAL_API_KEY set without asking: every run is paid for.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
