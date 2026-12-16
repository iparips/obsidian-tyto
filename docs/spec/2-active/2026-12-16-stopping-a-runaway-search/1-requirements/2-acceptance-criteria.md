---
created: 2026-12-16
updated: 2026-12-16
---

# Acceptance Criteria: Stopping A Search Pattern That Would Freeze Obsidian

## Setup

- A vault holding a note named Long line, whose body is the single line "word word word word word word word word word word !" repeated so it runs past 1,000 characters, and two notes that mention "dentist"
- The plugin built with `bun run build` and installed, and a configured API key

Run each check on desktop and on a phone. The phone runs a pattern slowest, so a freeze shows there first.

### Obsidian stays responsive while a pattern that froze it runs

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the user can scroll and type in another note while the turn runs
```

### A pattern that froze Obsidian ends its turn promptly

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the turn answers within a few seconds
```

### The model is told why RE2 refused its pattern

```gherkin
Given the two dentist notes
When  the user says "search my notes with the pattern (dent)ist\1? and tell me what it finds"
Then  the panel's steps show a Refused grep_notes step naming the backreference
```

### The model recovers from the refusal

The outcome is a judgement, so it lands here rather than in the suite.

```gherkin
Given the two dentist notes
When  the user says "search my notes with the pattern (dent)ist\1? and tell me what it finds"
Then  the model retries without the backreference, or tells the user the pattern is not supported
```

### An ordinary search answers as it did before

```gherkin
Given the two dentist notes
When  the user asks "which notes mention the dentist"
Then  the answer names both notes
```
