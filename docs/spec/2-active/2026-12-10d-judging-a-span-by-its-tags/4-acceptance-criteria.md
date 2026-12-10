---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Acceptance Criteria

Each check needs the real model, since what is judged is what the model chose to call and how it wrote the answer.

## Setup

- A vault with search on, whose daily notes over the last month carry a reflection tag and its children on some entries and none on others
- In that span, one tagged note whose first reflection is a struggle and whose second, further down, is a good moment
- An untagged entry in the span recording a good day in plain words: enjoyed, fun, happy
- A configured API key for the recommended model, and the default turn budget of 20

### A highlights question reads every note both greps found

```gherkin
Given the vault above
When  the user asks "what were my highlights last month?"
Then  the turn greps the span once for the reflection tag and once for highlight words, in one step
And   it reads every note the two greps returned in one read_note call
And   the answer includes the good moment from the mixed note and the good day from the untagged entry
```

If the mixed note is missing, check that the model read it: its row may show both matches inside one excerpt.

### No grep repeats a child of a tag already grepped

```gherkin
Given the same turn
When  the user reads its transcript
Then  no grep's pattern names reflection/gratitude, reflection/wins or any other child of reflection
And   the reflection grep's matching tags list reflection and its children
```

### The answer says how much of the span went unread

```gherkin
Given the same turn
When  the answer appears in the panel
Then  its last line counts the span's notes that neither grep reached, out of the notes searched
```

### The answer speaks to the user as you

```gherkin
Given the same turn
When  the user reads the answer
Then  it refers to the user as you throughout, and to people in the notes by name
```

### A long note in a multi-note read is skipped and read alone

```gherkin
Given a daily note in the span over 20,000 characters that the greps return
When  the user asks the highlights question
Then  the read_note result names that note as skipped for its length
And   the model either reads it in a read_note call of its own or says the answer leaves it out
```

### A span of 30 or more notes is summarised from excerpts

```gherkin
Given a span where the two greps return 30 or more notes between them
When  the user asks "what were my highlights this quarter?"
Then  the model answers from the grep excerpts without reading every note
And   it reads in full each note whose row shows matches outside its excerpt
```
