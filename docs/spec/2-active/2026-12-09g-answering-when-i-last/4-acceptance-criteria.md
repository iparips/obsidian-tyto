---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Acceptance Criteria

## Setup

- A real vault with the daily-notes plugin on, archived weeks under a second folder tree, and a meta folder of spec or skill notes that mention the topics the journal does
- A configured API key, on deepseek-v4-1-flash-1017 with reasoning low, the model and setting the motivating run used
- Search enabled in Tyto's settings

### A "last" question takes four steps or fewer

```gherkin
Given a topic mentioned in several dated entries and in a few meta notes
When  the user asks where they last did that thing, naming no span
Then  the turn answers in four turn steps or fewer
And   the answer cites the newest dated entry that records it
```

More than four steps where the transcript shows a grep with no note_name_date sort means the prompt rule asking for it did not take.

### A plan is not reported as the last time

```gherkin
Given the newest note mentioning the topic is a week's plan, and an older daily note records doing it
When  the user asks where they last did it
Then  the answer cites the older daily note
And   says the plan was a plan, where it mentions it at all
```

### The tag lines surface a tag the listing would have cut

```gherkin
Given a vault with more than 50 tags, one of them on a single note about the topic
When  the user asks about that topic
Then  the transcript shows the tag in a grep result's tag lines
And   no list_tags call precedes the first grep
```

### The eval case passes within its baseline

```gherkin
Given the eval suite run against the sample vault
When  the new last-walk case runs five times
Then  it passes five of five
And   its median model-call count, one per turn step, is at most four
```
