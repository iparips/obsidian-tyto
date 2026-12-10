---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget

## Motivation

A turn may spend 20 tool calls by default, set by the user as Turn step budget. Most turns fit. The ones that do not fail badly for a voice user:

- The model learns the budget on every request, but its advice covers searching only: search what fits, then answer. An edit turn has no advice at all, so it starts work it cannot finish.
- A turn that runs out ends on a fixed harness line: try a smaller instruction, and see the steps list. It does not say what landed, what did not, or that the instruction was reasonable and the budget too small.
- The user never learns the setting exists, or what to raise it to.

The idea came from the harness review, idea 3: [../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md](../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md). OpenCode ends a run that hits its step limit with one tools-off request for a summary.

## In Scope

- Plan: on every request, the model is asked to size the task against the calls left, for edits as well as searches.
- Ask before starting: when a task clearly will not fit the whole allowance, the model makes no tool call. It tells the user, names the budget the task needs, and names the Turn step budget setting. The reply ends the turn as an ordinary reply (D3).
- Running low: the advice sent once three calls are left is rewritten for both kinds of turn (D1).
  - A search turn still answers now from what it has, and its answer says what it did not search.
  - An edit turn keeps doing what fits rather than stopping.
- Report on exhaustion: a turn that spends its whole budget gets one more request with tools off, outside the budget (D2). The model says what changed, what did not, and the budget the whole task needed. Its words end the turn, above a shortened harness line (D4).
- The suggestion to raise the budget appears only in the turn's first reply or its last: the ask before starting, a running-low search answer, or the exhaustion summary. At most once per turn, and never on a turn that fits.
- Later turns' history keeps the exhaustion summary in place of today's fixed ending line, which a turn reads from three turns back (D5).
- One eval case: a task far too big for a small budget, asserting no note changes and the reply names the setting.
- The default budget stays at 20.
- These docs change with it:
  - docs/user/5-limits-and-privacy.md, on a turn running out
  - docs/user/4-settings.md, the Turn step budget row
  - docs/developer/manual-testing/5-session-and-recovery.md, SR7, whose expected result changes
  - docs/developer/architecture/2-vocabulary.md, the Exhausted ending
  - docs/developer/architecture/4-the-turn.md, what the ending carries
  - docs/developer/evals/5-writing-a-case.md, the case field setting the budget

## Out of Scope

- Continuing a turn after the user raises the budget. The user repeats the instruction.
- The harness computing or checking the suggested number. Only the model can size the work left.
- The running-low threshold of three calls, and the panel's running-low line. Both stay as they are.
- A summary for the stuck, cancelled and failed endings. Only exhaustion gets one.

## References

### Task

- src/model/prompt/budget-message.ts - open first: the budget text the model reads on every request, and where the new advice goes
- src/engine/turn/conversation-turn-runner.ts - open when adding the tools-off request on exhaustion
- src/engine/turn/ending/turn-outcomes.ts - open when changing the exhausted ending's text
- src/engine/turn/spending/iteration-counter.ts - open when the running-low threshold matters: three calls left, half a call per batched call
- src/engine/turn/model-service.ts - open when adding the tools-off request: askModel always sends the tool schemas today
- src/model/providers/types.ts - open when ChatProvider.complete gains a tool choice
- src/model/providers/mistral-provider.ts - open when adding a tool choice to a request; it sends tool_choice auto today
- src/model/history/history-turn.ts - open when the exhaustion summary replaces the fixed ending line in history: ENDINGS_WITH_REPLY decides which endings keep their reply
- src/model/history/abridged-text.ts - open for the fixed ending line, kept for a summary that failed
- src/session/transcript/transcript-turn-section.ts - open when the transcript must keep the summary: it cuts the last step's tail on every ending but Replied and Answered

### Project

- [../../3-archived/2026-12-05-knowing-the-turn-budget/1-index.md](../../3-archived/2026-12-05-knowing-the-turn-budget/1-index.md) - open when changing the budget text: why each line of it reads as it does

### Architecture

- [../../../developer/architecture/4-the-turn.md](../../../developer/architecture/4-the-turn.md) - open when adding a step or an ending to the turn loop
