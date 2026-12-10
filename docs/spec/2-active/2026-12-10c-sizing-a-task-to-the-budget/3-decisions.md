---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Decisions

## Requirements

### Decisions

### D1: Does the model keep working after the running-low warning? [resolved 2026-12-10]

Keep working. The user, taking the recommendation.

At three calls left, the model is told today to stop searching and answer now. With this change it also judges whether the rest of the task fits.

Scenario: "tidy the headings in these five notes", with three notes done and three calls left. The user hears:

- Keep working: two more edits land, then the summary on exhaustion says what remains and suggests a budget.
- Stop now: the reply says three notes are done, two remain, and suggests a budget. The last three calls go unspent.

| Option       | Cost                                                |
| ------------ | --------------------------------------------------- |
| Keep working | Relies on the exhaustion summary; one extra request |
| Stop now     | Leaves calls unspent on work that would have fit    |

Recommend keep working: the summary on exhaustion carries the suggestion, so stopping early buys nothing.

### D2: Does the summary request on exhaustion count against the budget? [resolved 2026-12-10]

Outside the budget. The user, provided it is no harder to build than reserving a call. It is simpler: the request follows the loop's end, where reserving one changes when the loop stops.

The extra tools-off request runs after the budget is spent.

Scenario: a 20-call turn runs out. The steps list shows:

- Outside the budget: the budget spent, then a summary step. A batch can overshoot, so the count may read past 20.
- Inside: the turn stops at 19 to keep one call for the summary.

| Option      | Cost                                               |
| ----------- | -------------------------------------------------- |
| Outside     | The turn makes 21 requests where the user set 20   |
| Reserve one | Every turn loses a call, though most never run out |

Recommend outside: the budget caps tool calls, and the summary makes none.

### D3: What does the user see when the model asks before starting? [resolved 2026-12-10]

An ordinary reply. The user.

The model replies with text and no tool call, which ends the turn as an ordinary reply today.

Scenario: "rewrite every note from last month in the new template". The panel shows:

- Ordinary reply: the model's words, like any answer.
- A marked ending: the model's words, with a harness line naming the setting and how to open it.

| Option         | Cost                                                   |
| -------------- | ------------------------------------------------------ |
| Ordinary reply | The setting's name rests on the model saying it right  |
| Marked ending  | A new ending kind, and the harness must detect the ask |

Recommend ordinary reply: detecting the ask needs a tool or a parse, and the prompt gives the model the setting's exact name.

### D4: Does the harness line stay below the model's summary on exhaustion? [resolved 2026-12-10]

Both. The user.

Scenario: a turn runs out. The panel shows:

- Both: the model's summary, then "Tyto ran out of steps for this turn after 20."
- Summary only: the model's words alone.

| Option       | Cost                                                   |
| ------------ | ------------------------------------------------------ |
| Both         | A second line that repeats part of the summary         |
| Summary only | Nothing certain if the summary request fails or is cut |

Recommend both, with the harness line shortened to the fact: the user must know the turn was stopped, not finished.

### D5: Does the next turn see the exhaustion summary? [resolved 2026-12-10]

The summary. The user, taking the recommendation.

Earlier turns are abridged in what each request sends. A turn that ran out stores no reply today, so the next turn reads only "Not done: the turn ran out of steps."

Scenario: a turn runs out with three of five notes edited, and the user raises the budget and says "carry on". The model sees:

- The summary: which three notes changed and which two remain, so it can carry on.
- The fixed line: that the turn ran out, and nothing about where.

| Option         | Cost                                                  |
| -------------- | ----------------------------------------------------- |
| The summary    | One more stored reply; history abridging must keep it |
| The fixed line | "Carry on" has nothing to carry on from               |

Recommend the summary: it is the only record of where the turn stopped.

### Assumptions

- The model can size a task well enough to tell clearly-too-big from close. If cheap models over-ask, ordinary turns start asking, and the advice needs a firmer threshold or must be cut back to the end-of-turn suggestion.
- A text reply asking before any search ends the turn as an ordinary reply. SearchAnswerVerdict (Engine) sends a reply back only when it reads as a tool call written out, or once a search has found notes and nothing was written. An ask written as prose before any search meets neither.
- MistralProvider (Model) accepts tool_choice none on a request that still lists tools. If it does not, the summary request sends no tools. Only a live call settles it, so the design confirms it.
