---
created: 2026-12-18
updated: 2026-12-18
---

# Acceptance Criteria: Updating The Dependencies

## Setup

- A vault with a few markdown notes
- A configured Mistral API key
- The branch's development build installed with `./install`

### The plugin loads on the updated stack

```gherkin
Given the branch's build installed in the vault
When  the user reloads Obsidian and opens Tyto's panel
Then  the panel opens with no error in the developer console
```

A blank panel or a console error naming preact points at the preact update.

### A dictated edit still lands in the note

```gherkin
Given a note open and the panel targeting it
When  the user says "add a list item that says buy milk"
Then  the note gains a list item reading "buy milk"
```

### A date question is still answered

```gherkin
Given search turned on in Tyto's settings and the Daily notes core plugin on
And   a daily note for last Tuesday, named in the Daily notes format
When  the user asks "what did I write last Tuesday"
Then  the reply names that note
```

A wrong date range points at the chrono-node update.

### CI passes on the final commit

```gherkin
Given the pull request's final commit
When  the Build workflow runs on it
Then  every step passes under the new Bun
```
