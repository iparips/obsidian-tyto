---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Acceptance Criteria

## Setup

- The eval suite, with a Mistral API key

### A real run reports its spend

```gherkin
Given the questions-about-my-notes group
When  the eval suite runs it on the default model, five runs per case
Then  each case's row names its prompt tokens, completion tokens, model calls, tool calls and model time
And   challenges-last-month's highest prompt tokens equal the sum of the Call lines in its worst run's transcript
```

Both come from the same recorded steps, so this checks the summing and the choice of the highest run, not whether a call went unrecorded.

### A real run reports its refusals

```gherkin
Given the working-with-lists group on zai-glm-5-3-flash
When  the eval suite runs it
Then  each case names its refusals by kind
And   every kind but "other" matches a by-hand count of the "Refused" lines in its transcripts
```

"Other" may be higher than its Refused lines, since answer_from_search and run_command refusals publish none.

### A priced model shows a cost

```gherkin
Given a price configured for the default model
When  the eval suite runs any group
Then  each case and the run total name a cost in US dollars
```
