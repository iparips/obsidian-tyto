---
created: 2026-12-04
updated: 2026-12-04
---

# Review Parity With Open Or Create File: Acceptance Criteria

## Setup

- A vault with Tyto installed from this branch, and a Mistral API key
- A release build: bun run build

### The bundle creates no script element

```gherkin
Given the release build of main.js
When  a person searches it for createElement("script") and for react-dom
Then  neither is found
```

### The panel works as before

```gherkin
Given the panel open on a note
When  the user records "add apples under Shopping" and stops
Then  the steps list shows the turn
And   apples lands under Shopping
And   copying the transcript puts it on the clipboard
```

Runs on desktop and mobile. A panel that renders but does not update points at a hook or an event that moved, not at the engine.

### Settings save as typed

```gherkin
Given the settings tab open
When  the user types a new entry into Allowed commands and closes settings without leaving the field
Then  reopening settings shows the new entry
```

A value lost here is the onChange to onInput move, since Preact fires onChange on blur. The API key field is Obsidian's own control and does not test the swap.

### A copy install keeps the settings of a linked one

```gherkin
Given Tyto installed with ./install --link and an API key saved
When  the user runs ./install
Then  the installed plugin still has the API key
```

### A release published from a draft gets its assets

```gherkin
Given a release drafted and then published on GitHub
When  the Build workflow finishes
Then  the release carries main.js, manifest.json and styles.css
```

The scan reads the release, so this is also the check that the next re-scan sees the swap.
