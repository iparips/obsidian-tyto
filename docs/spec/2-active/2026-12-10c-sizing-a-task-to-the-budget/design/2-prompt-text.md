---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: The Prompt Text

The exact text the model reads, since the text is the behaviour. BudgetMessage (Model Prompt) builds it from TurnBudget (Model) alone, as today, and still names no tool.

The message is not part of release-3-prompt.txt: it is a separate system message sent after the history, and grep finds none of its words in the fixture. The fixture stays as it is.

## Room Left

The count line is today's, unchanged. Shown for a turn of 20 with nothing spent.

```text
This turn has 20 of its 20 calls left. The first tool call in a reply costs 1, and each further call in the same reply costs 0.5, so batch the calls you already know you need.
Size the task against what is left: about one call for each search, and two for each note you read and change.
Most tasks fit: do them, and do not mention the budget.
Before your first tool call only, if the instruction itself shows the task needs more than twice the calls left, such as changing more notes than there are calls, make no tool call. Say it will not fit, and name the number to raise the Turn step budget setting to.
A question that will not fit: search what fits, answer from it, and say what you did not search.
Changes that may not fit: start, and make them note by note. If the calls run out, you will be asked to say what changed.
```

## Running Low

Sent while 1 to 3 calls are left, as today. The count line is unchanged and opens it.

```text
This turn has 3 of its 20 calls left. The first tool call in a reply costs 1, and each further call in the same reply costs 0.5, so batch the calls you already know you need.
That is about to run out.
If you are answering a question, stop searching and answer now from what you have. Say what you did not search, and if that leaves the question unanswered, name the number to raise the Turn step budget setting to.
If you are changing notes, keep making the changes that fit, and do not stop to report: when the calls run out, you will be asked to say what changed.
```

## Spent

Sent only on the summary request, which is the one request made with no calls left. It replaces the count line, since batching advice is meaningless with tools off.

```text
This turn has spent all of its 20 calls, so no tool can be called now.
Reply to the user in words only: what you did, and what is left undone. Count a note as changed only where a tool result above shows the change applied.
Then name the number to raise the Turn step budget setting to, counting what this turn spent and what the rest needs, and say that asking again after raising it would finish the task.
```

The grounding sentence is there because a live check on mistral-medium-latest, given a history with one read and no edit, replied "Added a line to Fruit.md". deepseek-v4-1-flash-1017 reported the same history correctly.

## What Keeps A Cheap Model From Asking

Four parts of the text do the work, so a turn that fits reads no reason to talk about the budget.

- "Most tasks fit: do them, and do not mention the budget" comes before the ask rule. A model skimming for permission meets the default first.
- The threshold is twice the calls left, not "will not fit". Ten notes at a budget of 5 needs about 20 calls, four times over. Four notes at 6 needs about 8, under twice, so the exhaustion check in the acceptance criteria starts rather than asks.
- "The instruction itself shows" bars a search to size the task. A search that finds notes and writes nothing makes SearchAnswerVerdict (Engine) send the ask back as an answer to correct, so the ask has to come first.
- "Before your first tool call only" bars asking mid-turn. Past that point, D1 holds: keep working, and the exhaustion summary carries the suggestion.

The latest eval run before this change, on 2026-12-10, spent at most 12 of 20 calls in any case and never reached running low. No case's instruction names more notes than calls, so none meets the ask rule. The build reruns the suite to confirm both, per [../4-acceptance-criteria.md](../4-acceptance-criteria.md).

## How BudgetMessage Picks The State

| State       | When               | Lines                                |
| ----------- | ------------------ | ------------------------------------ |
| Spent       | callsLeft is 0     | The three spent lines, no count line |
| Running low | runningLow is true | Count line, then the three low lines |
| Room left   | Otherwise          | Count line, then the five room lines |

callsLeft of 0 needs no new TurnBudget field. IterationCounter (Engine Turn Spending) reports remaining as never below 0, and the loop asks only while calls are left, so 0 reaches the message on the summary request alone.

## The Transcript's Budget Line

The turnBudgetLines helper in transcript-turn-step.ts (Session Transcript) names the state rather than the text, per the 2026-12-05 spec's D5. It gains the spent state:

```text
- budget: 0 of 20 calls left, tools off for the summary
```
