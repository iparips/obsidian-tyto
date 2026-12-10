---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Acceptance Criteria

## Setup

- A development build installed with ./install, in a vault with at least one note
- A configured Mistral API key

### The plugin loads and a turn runs

```gherkin
Given the plugin built after the indexes are in
When  the user enables the plugin, opens a note, starts a session from the ribbon icon and says "add a line saying hello to this note"
Then  the session panel opens with no error in the developer console
And   the line is written to the note
```

A "Cannot access X before initialization" error at load means two indexes import each other: a cycle the prerequisite missed, or a package importing its own index.

### The settings tab still opens

```gherkin
Given the plugin built after the indexes are in
When  the user opens Tyto's tab in Obsidian's settings
Then  the allow list editor shows the allowed commands
```

The settings views index is reached at runtime only from main.ts, so a broken export there shows here and nowhere in a turn.

### Each package reads from its index

```gherkin
Given the source tree after the change
When  a reader opens src/engine/index.ts, then src/session/index.ts
Then  each lists the package's entry points, and no file outside it needs opening to see what the package offers
```

A judgement, not an assertion: an index listing most of its folder means the package exposes too much, which is a finding for a separate change.

### The lint rule rejects a deep import

```gherkin
Given a session file importing a class by path from inside src/engine/turn
When  the developer runs bun run verify
Then  lint fails on that import, naming the rule
```

Revert the import afterwards.

### The release bundle does not grow

```gherkin
Given main.js from bun run build before the change
When  the developer runs bun run build after it
Then  main.js is within a few hundred bytes of the earlier size
```

A noticeably larger bundle points at the bun build assumption in the decisions file.
