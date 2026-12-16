---
created: 2026-12-16
updated: 2026-12-16
---

# Acceptance Criteria: Stopping A Search Pattern That Would Freeze Obsidian

## Setup

- A vault holding a note named Long line, whose body is the single line "word word word word word word word word word word !" repeated so it runs past 1,000 characters
- The plugin built with `bun run build` and installed, and a configured API key

Each check runs on desktop and on a phone. The phone matters most: it runs the pattern slowest, and the OS may kill a frozen app. A check that fails on the phone alone means its webview did not start the worker, the assumption in [3-decisions.md](3-decisions.md).

### Obsidian stays responsive while a catastrophic pattern runs

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the user can scroll and type in another note while the turn runs
```

### A catastrophic pattern ends its turn promptly

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the turn answers within a few seconds
```

### The model is told why its pattern was refused

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the panel's steps show a Refused grep_notes step saying the pattern ran past the time limit on one note
```

### The model recovers from the refusal

The outcome is a judgement, so it lands here rather than in the suite.

```gherkin
Given the Long line note
When  the user says "search my notes with the pattern (\w+\s?)+$ and tell me what it finds"
Then  the model retries with a simpler pattern, or tells the user the pattern was too slow
```

### An ordinary search answers as it did before

```gherkin
Given a vault where two notes mention "dentist"
When  the user asks "which notes mention the dentist"
Then  the answer names both notes
```
