---
created: 2026-12-09
updated: 2026-12-10
---

# Forgetting Earlier Turns: Acceptance Criteria

## Setup

- The eval suite, with a Mistral API key, and the follow-up cases added
- The per-case spend from 2026-12-09d-counting-what-a-case-costs, before any level lands
- A personal vault, on desktop and on a phone

### The follow-up cases pass before anything is forgotten

```gherkin
Given the follow-up cases and the history sent whole, as today
When  the eval suite runs them on the default model
Then  every one passes
```

### Each level keeps the suite passing

```gherkin
Given one more level landed
When  the eval suite runs every case on the default model
Then  every case that passed before still passes
And   the follow-up cases' median prompt tokens over five runs are no higher than before the level
```

A follow-up case that newly fails names the level that took what it needed. Read the earlier turns as sent in its transcript (D5) before changing the level.

### A long session on a phone sends less

```gherkin
Given a session of ten mixed questions and edits on a phone, run once with every level and once with the history whole
When  the user makes the same eleventh edit in each
Then  with the levels, the edit's prompt tokens are lower
And   its first answer is no slower
```

### A follow-up works by voice

```gherkin
Given a session in which a question was answered three turns ago
When  the user asks "which notes was that from"
Then  the panel names at least one note the earlier answer cited
```

### An older plugin still opens a marked session

```gherkin
Given a session several turns long, saved by this version
When  the user installs the 0.8.0 release and opens the panel
Then  the session restores with its history
And   the next utterance runs and replies
```

The older plugin drops the marks when it next saves, so this version then sends that history whole. That is expected, not a failure.
