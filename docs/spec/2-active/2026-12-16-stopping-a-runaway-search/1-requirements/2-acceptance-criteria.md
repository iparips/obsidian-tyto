---
created: 2026-12-16
updated: 2026-12-16
---

# Acceptance Criteria: Stopping A Search Pattern That Would Freeze Obsidian

## Setup

- A vault holding a note named Long line, whose body is the single line "word word word word word word word word word word !" repeated so it runs past 1,000 characters, and two notes that mention "dentist"
- The plugin built with `bun run build` and installed, and a configured API key

Run each check on desktop and on a phone. The phone runs a pattern slowest, so a freeze shows there first.

### A pattern that froze Obsidian is refused at once

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the panel shows a progress line for a refused grep_notes call, naming the quantified group
```

### Repeats that froze Obsidian are refused at once

```gherkin
Given a note whose body is one 3,000-character line with no "dentist"
When  the user says "search my notes with the pattern .*\s.*\s.*dentist"
Then  the panel shows a progress line for a refused grep_notes call, naming the repeats
```

### The model recovers from the refusal

The outcome is a judgement, so it lands here rather than in the suite.

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the model retries with a pattern the check allows, or tells the user the pattern is not supported
```

### An ordinary search answers as it did before

```gherkin
Given the two dentist notes
When  the user asks "which notes mention the dentist"
Then  the answer names both notes
```

### A pattern at the cap answers without a visible freeze

The phone shows the cost of the cap of 50 first.

```gherkin
Given the two dentist notes, on a phone
When  the user says "search my notes with the pattern .*dentist"
Then  the answer names both notes without a visible freeze
```
