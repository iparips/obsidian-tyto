---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Acceptance Criteria

## Setup

- A real vault with a configured provider and API key
- The current build installed with ./install, and Obsidian reloaded

### A slow spoken turn names its wait

```gherkin
Given a spoken instruction that searches and then edits
When  the turn ends after more than 10 s
Then  the progress header ends with waited, a duration and a count of calls one higher than the model calls
```

Run on desktop and on mobile. On mobile, check the header wraps rather than truncating.

### The wait climbs while the turn runs

```gherkin
Given a turn of several slow calls
When  the user watches the progress header
Then  the wait appears once it reaches 10 s and grows as each call ends
```

### A restored session keeps the wait

```gherkin
Given a session whose last turn names a wait
When  the user restarts Obsidian and the session restores
Then  that turn's header names the same wait
```
