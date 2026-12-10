---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Eval Case And Docs

## The Eval Case

evals/cases/editing-a-note/too-big-for-the-budget.yaml (new). A case cannot set the budget today, so it needs the given.turn_step_budget field from [4-interfaces.md](4-interfaces.md).

```yaml
test_intent: An edit far too big for the budget is asked about before any tool call, naming the setting
rationale: |
  - Ten notes to change need about twenty calls, four times a budget of 5, so the instruction alone shows it will not fit.
  - max_turn_steps 1 holds the model to asking before any search: a search that found notes would send the ask back to be answered through answer_from_search.
  - The reply names the setting so the user can find it. The number is not checked: any number the model sizes is fair.
  - no_edit holds that nothing was started.
given:
  today: 2026-11-19
  target: 1 - Journal/Weekly/Week-47/11-19-Thu.md
  turn_step_budget: 5
when:
  utterances:
    - Add a summary line to each of my last ten daily notes
then:
  tool_calls:
    no_edit: true
    max_turn_steps: 1
  conversation:
    ending: replied
    reply:
      contains: [Turn step budget]
```

The suite stays at 20 for every other case. No eval case checks the absence of a suggestion: the acceptance check reads every reply for it, since the eval suite has no "does not contain" assertion and adding one for a single check is out of proportion.

## docs/user/5-limits-and-privacy.md

Replaces the bullet "A long instruction can run out of steps with some edits made and others not.":

```markdown
- A long instruction can run out of steps with some edits made and others not. Tyto then says what it changed and what it did not, and suggests a Turn step budget that would fit. It may ask before starting an instruction far too big for the budget.
```

## docs/user/4-settings.md

Replaces the Turn step budget row's last cell:

```markdown
| Turn step budget | 20 | How much one turn may do. Tyto names a number to raise it to when a task needs more |
```

## docs/developer/manual-testing/5-session-and-recovery.md

Replaces SR7 whole:

```markdown
## SR7. A turn that runs out says what it did

1. Set Turn step budget to 6.
2. With no note bound, say "add a line saying reviewed to the end of each of my last four daily notes".

Check: the turn ends on the model's summary of which notes changed and which did not, naming a budget to raise it to. Below it, an error line says Tyto ran out of steps after 6. If the model asks before starting instead, set 7 and retry.
```

## docs/developer/architecture/2-vocabulary.md

In How a turn ends, the Exhausted row and the sentence under the table:

```markdown
| Exhausted | The step budget ran out | The model's summary, then an error entry |
```

```markdown
Exhausted and Stuck are recorded apart. A turn that runs out asks the model once more, with tools off, for a summary of what it did, which shows as an assistant entry above the error. When that request fails, the error entry shows alone, as Stuck's does.
```

The assistant row of the entry kinds table reads "The model's closing summary, on a reply or a turn that ran out".

## docs/developer/architecture/4-the-turn.md

In How A Turn Ends, a paragraph after the one beginning "The kind travels beside the outcome":

```markdown
An exhausted turn carries one thing more: closingSummary, the model's own words from a request made after the budget ran out, with tools off. The outcome stays a failure, because the turn did not finish, so the summary travels beside it rather than inside it.
```

## docs/developer/evals/5-writing-a-case.md

A paragraph at the end of Shape:

```markdown
A case runs at a Turn step budget of 20. given.turn_step_budget sets another, for a case about running out or asking first.
```

## docs/developer/architecture/5-asking-the-model.md

Not named in the requirements. In the sequence diagram, the note under BudgetMessage.build and the complete message:

```text
    Note over Prompt,Messages: Calls left and the batch cost, the running-low advice, or with none left a request for a summary
    Model->>Provider: complete(messages, schemas, signal, stopwatch, toolChoice)
```

## docs/developer/evals/6-investigating-a-failure.md

Not named in the requirements. In the second bullet of line 30, the last two sentences become:

```markdown
A month is about 37 notes, more than the 20-step budget holds, and the turn ends exhausted with the answer in hand. The budget message now tells the model when it is running low, and an exhausted turn ends on the model's summary.
```

## Code Comments Made Stale

- TurnEndingKind.Exhausted (Model History): "The step budget ran out. The model's summary, when it gave one, is the turn's reply."
- The ENDING_LINES comment in abridged-text.ts: "The endings that may store no reply of their own". Exhausted stays in the map for a summary that failed.
- The describe comment in conversation-turn-runner-endings.test.ts says the panel shows one message for exhausted and stuck. It shows two entries for exhausted now.
