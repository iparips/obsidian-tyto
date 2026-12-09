---
created: 2026-12-05
updated: 2026-12-05
---

# Counting The Model Wait: Acceptance Criteria

## Setup

- A real vault with a configured provider and API key
- The current build installed with ./install, and Obsidian reloaded

### A slow call shows its count climbing

```gherkin
Given a turn whose provider call takes longer than 5 seconds
When  the user watches the panel during the call
Then  the pending line reads Thinking… followed by a count that rises each second
```

Run on desktop and on mobile. If mobile throttles the timer, the count jumps by several seconds rather than ticking, and still matches the time waited.

### The count restarts for the next call

```gherkin
Given a turn that searches and then edits, so it makes several calls
When  the user watches the panel across the steps
Then  the count goes while tools run
And   starts again from no count at the next call
```

### A long utterance counts its transcription

```gherkin
Given a recording of about a minute
When  the user stops it
Then  the pending line reads Transcribing… followed by a rising count once 3 seconds pass
```

### Stopping clears the count

```gherkin
Given a call showing a count
When  the user stops the turn
Then  the pending line reads Stopping… with no count
```
