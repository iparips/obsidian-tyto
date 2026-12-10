---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Acceptance Criteria

## Setup

- A development build installed with ./install, in a vault with at least one note
- A configured Mistral API key

### A turn still runs end to end

```gherkin
Given the plugin built after the move
When  the user opens a note and says "add a line saying hello to this note"
Then  the line is written to the note
And   the panel shows the model's reply under the instruction
```

A failure here with the unit suite green points at the bundle, not the move: check that ./install picked up the new build.

### A note a tool opens relabels the running turn

```gherkin
Given a session bound to a note, with an Obsidian command allowed that opens another note
When  the user asks for that command to run
Then  the other note opens and the panel header names it
And   the running turn in the panel names the other note
```

### A note the user opens mid-turn leaves the running turn's label

```gherkin
Given a turn running on a note
When  the user opens another note by hand before the turn ends
Then  the panel header names the other note
And   the running turn still names the note it began on
And   the turn's edits land in the note it began on
```

A turn relabelled here means the panel took the user's move for a tool's: EditEngine and the tools no longer agree on who moved.

### A note already open in another tab moves the header

```gherkin
Given a session bound to a note, with a second note open in another tab
And   that tab viewed once and left, so Obsidian has loaded its editor
When  the user asks to edit the second note, and picks it when the panel offers a choice
Then  the panel header names the second note
And   the running turn names it too
```

A header left on the first note means it follows only file-open, which this case never fires: the note already has an editor, so nothing is opened. A tab never viewed is not loaded, so the open fires file-open and the check passes without testing this case.
