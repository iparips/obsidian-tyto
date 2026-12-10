---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: The Exhaustion Step

The rule: a turn that spends its budget asks the model once more, with tools off, and ends on what the model says, above the harness's own line.

## Where The Request Is Made

ConversationTurnRunner.run (Engine Turn) keeps its loop. Where it returns TurnOutcomes.exhausted today, it awaits a private step that:

1. Ends the turn Cancelled through TurnEndingService.endTurnAsCancelled (Engine) when the cancel already fired. The user pressed stop, so a summary they did not wait for is not asked for.
2. Otherwise calls ModelService.askModelWithToolsOff (Engine Turn, new) with spend.iterationCounter.budget(), which has 0 calls left.
3. Hands the outcome to TurnEndingService.endTurnAsExhausted (Engine, new) with the allowance and the notes written.

The step runs after the loop rather than inside it, so it spends nothing and never reaches spendOn: no charge, no spentFn, no running-low line (D2). The ending is recorded by recordEndingAndGetResult as every other ending is.

askModelWithToolsOff is askModel with tool choice none. Both delegate to one private method holding today's askModel body, which passes the choice to ChatProvider.complete (Model Providers). So the summary request is recorded as a turn step, publishes modelCallStarted and modelCallEnded, and sends the same system prompt, history and tool schemas as the steps before it.

## Why Tools Stay Listed

Live calls on 2026-12-10 against deepseek-v4-1-flash-1017 and mistral-medium-latest accepted both forms: tools listed with tool_choice none, and no tools at all, each after a history holding a tool call and its result. Both returned text and no calls. Tools stay listed with none (D7):

- The request matches the turn's earlier ones up to the trailing messages, so a provider's prefix cache still applies.
- The system prompt names tools throughout. A request listing none would contradict it.

## What The Ending Carries

endTurnAsExhausted reads the outcome in this order:

| Outcome of the request                         | Ending    | History                      | Result carries                               |
| ---------------------------------------------- | --------- | ---------------------------- | -------------------------------------------- |
| Cancelled mid-flight                           | Cancelled | The cancelled note, as today | Outcome cancelled with notes written         |
| Failed                                         | Exhausted | Nothing                      | Failure with the steps-list line             |
| Text that is empty, or a written-out tool call | Exhausted | Nothing                      | Failure with the steps-list line             |
| Tool calls despite tool_choice none            | Exhausted | Nothing                      | Failure with the steps-list line             |
| Text                                           | Exhausted | The text as a model message  | Failure with the short line, and the summary |

The written-out call is read by SpokenToolCall.inReply (Engine Turn Ending), already used on ordinary replies. A cheap model with tools off may write the call it wanted as text, and that must not reach the user as the summary.

The two harness lines, from TurnOutcomes (Engine Turn Ending):

```text
Tyto ran out of steps for this turn after 20.
Tyto ran out of steps for this turn after 20. The steps list shows where they went.
```

The first follows a summary (D4). The second stands alone, so the user still has somewhere to look. "Try a smaller instruction, or say which note to use" goes from both: the new advice is to raise the budget, and the summary says so with a number.

## How The Summary Reaches The Panel

The outcome stays a chat failure, since the turn did not finish. The summary travels beside it:

- EndedTurn (Engine Turn Ending) gains closingSummary, null on every ending but this one.
- TurnResult.ofEndedTurn copies it, and TurnResult.of sets it null.
- SessionPanel (Session Views) and PanelRecorder (Eval Run) dispatch turnExhausted (Session Models, new) for every Exhausted result, ahead of the failed branch.
- PanelReducer (Session Models) ends the turn with an assistant entry for the summary when there is one, then the error entry.
- The notice is notifyFailed with the harness line only. The summary is long, and a notice carrying it would hide the line saying the turn was stopped.

Restoring a session needs nothing new: both entries are kinds the store already saves.

## How The Transcript Shows It

The summary request is the turn's last step, so the transcript writes it as one more Turn step:

- Request: the parts cited by version, and the budget line from [2-prompt-text.md](2-prompt-text.md).
- Response: the call line with no charge, then the summary as text. A failed request reads "no reply recorded after" its wait, as any failed step does today.
- Harness: Outcome exhausted.

TranscriptTurnSection (Session Transcript) keeps the last step's tail whole only for Replied and Answered, and cuts it at the last model text otherwise. Left alone, it would cut the summary out. closesWithTheModelsOwnWords gains Exhausted. A failed summary leaves the tail empty, so nothing is cut either way.

## What Later Turns See

D5 keeps the summary. HistoryTurn (Model History) keeps a turn's last message at the most abridged level when its ending is in ENDINGS_WITH_REPLY and the message is model text with no calls. Exhausted joins the list.

When the summary failed, the last message is a tool result, endsOnReply is false, and AbridgedText (Model History) writes its fixed line as today. That line stays, with its comment narrowed to say Exhausted stores a reply when the summary landed.

The last finished turn is sent whole and the one before it clipped, so the summary matters most from three turns back. The next turn sees it at the end of the turn's full record.
