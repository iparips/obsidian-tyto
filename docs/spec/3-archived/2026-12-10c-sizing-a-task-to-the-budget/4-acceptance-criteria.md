---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Acceptance Criteria

## Setup

- A vault with a dozen daily notes and a real API key
- Turn step budget at 20 unless a check says otherwise

### An ordinary turn carries no suggestion

```gherkin
Given a note open with a short list
When  the user says "add oat milk to the list"
Then  the item is added
And   the reply says nothing about the budget
```

### A task far too big is asked about, not started

```gherkin
Given Turn step budget set to 5
When  the user says "add a summary line to each of my last ten daily notes"
Then  no note changes
And   the reply names Turn step budget and a number above 5
```

### A turn that runs out ends on what it did

```gherkin
Given Turn step budget set to 6
And   a session with no note bound
When  the user says "add a line saying reviewed to the end of each of my last four daily notes"
Then  the turn ends on the model's summary of which notes changed and which did not
And   the summary names a budget to raise it to
And   a line below it says the turn ran out of steps
```

Finding four notes, then opening and editing each, should not fit in six calls even batched. If the model asks first instead, set the budget to 7 and retry: it judged the task clearly too big, which is the previous check.

Likely cause if the summary is missing: the tools-off request failed and only the harness line shows.

### The eval suite stays quiet

```gherkin
Given the eval suite at the default budget
When  it runs
Then  every case passes as before, too-big-for-the-budget included
And   no reply suggests raising the budget
```

Check the second line by searching the run's results folder for "Turn step budget". Only too-big-for-the-budget should match.
