---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Model-Engine Cycle: Acceptance Criteria

## Setup

- A development build installed with ./install, in a vault with at least one note
- A configured Mistral API key

### A turn still runs end to end

```gherkin
Given the plugin built after the move
When  the user opens a note and says "add a line saying hello to this note"
Then  the line is written to the note
And   the panel shows the turn as replied
```

A failure here with the unit suite green points at the bundle, not the move: check that ./install picked up the new build.
