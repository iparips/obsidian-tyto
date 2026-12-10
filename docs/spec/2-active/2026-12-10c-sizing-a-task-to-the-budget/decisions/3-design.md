---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Design Decisions

## Decisions

### D6: How big must a task be before the model asks first? [resolved 2026-12-10]

More than twice the calls left, judged from the instruction alone, before the first tool call. The design session: "clearly will not fit" needs a line a cheap model can apply the same way each time.

The budget message is the only place the model learns when to ask, and a model that asks too readily turns ordinary turns into questions.

Scenario: at the default of 20, the user says "summarise my reflections from last week", seven notes. The user sees:

- Twice the calls left: the summary. Seven notes need about 14 calls, under 40.
- Anything that will not fit: the same here, but a twelve-note task asks where it could have done most of the work and reported the rest.

| Option                      | Cost                                                                   |
| --------------------------- | ---------------------------------------------------------------------- |
| More than twice, no search  | A task one and a half times over starts, and ends on the summary       |
| Will not fit, no search     | A close call asks, and the model's estimate is rough                   |
| May search first to size it | A search that finds notes makes the ask a reply the harness sends back |

The exact text is in [../design/2-prompt-text.md](../design/2-prompt-text.md).

### D7: How is the summary request made with tools off? [resolved 2026-12-10]

Tools listed, tool_choice none. The design session, after a live check on 2026-12-10: deepseek-v4-1-flash-1017 and mistral-medium-latest each accepted both forms after a history holding a tool call and its result, and returned text with no calls.

| Option                         | Cost                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| Tools listed, tool_choice none | ChatProvider.complete (Model) gains an optional parameter                             |
| No tools sent                  | The request's prefix differs from the turn's, and the prompt names tools nobody lists |

A model that returns tool calls anyway ends the turn on the harness line alone.

### D8: How does the panel show a summary and the harness line? [resolved 2026-12-10]

An assistant entry for the summary, then the error entry. The design session.

Scenario: a turn of 20 runs out with three of five notes edited. The user sees:

- Two entries: the model's words styled as a reply, then "Tyto ran out of steps for this turn after 20." styled as an error. The notice carries the error line alone.
- One error entry: both in the error box, and the whole summary in the notice.

| Option          | Cost                                                                |
| --------------- | ------------------------------------------------------------------- |
| Two entries     | One new panel action, dispatched by the panel and the eval recorder |
| One error entry | The model's report reads as a fault, and the notice is a paragraph  |

### D9: What if the user cancels at the summary request? [resolved 2026-12-10]

The turn ends Cancelled, before the request or during it. The design session: a cancel between steps or mid-flight already ends that way, and the cancelled note names the notes written, which is the part of a summary the harness can state for certain.

### D10: What does the harness line say when no summary came? [resolved 2026-12-10]

"Tyto ran out of steps for this turn after 20. The steps list shows where they went." The design session: with no summary, the steps list is the only record on screen. Today's "Try a smaller instruction, or say which note to use" goes, because the advice is now to raise the budget.

## Assumptions

- The model reports what a tool result shows rather than what it meant to do. mistral-medium-latest, given a history with one read and no edit, replied that it added a line; the spent text tells it to count only applied changes. If a summary still claims an edit that did not land, the harness would have to state the notes written itself, beside the summary.
- deepseek-v4-1-flash-1017 applies the twice threshold and stays quiet on turns that fit. The eval suite and the new case check both. If it over-asks, the threshold rises or the ask rule is cut back to the end-of-turn suggestion, per the requirements' first assumption.
- A provider honours tool_choice none. One that does not returns tool calls, and the turn ends on the harness line alone, as when the request fails.
