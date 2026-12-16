---
created: 2026-12-16
updated: 2026-12-16
---

# Tasks: Stopping A Search Pattern That Would Freeze Obsidian

Each commit passes `bun run verify`. Fallow fails an export nothing uses, so SearchPattern (Search, new) lands in the same commit as its first caller.

1. Add the dependency: `bun add re2js@2.11.0`, committing package.json and bun.lock. Fallow may flag an unused dependency, so this commit can fold into the next.
2. Compile through RE2, one commit. Add src/search/search-pattern.ts and its test per [3-changed-members.md](3-changed-members.md). Change NoteGrep and TagReader (Search) to compile through it, and add their tests and the harness test per [4-unit-tests.md](4-unit-tests.md).
3. Tell the model. Replace the pattern's description with the text in [3-changed-members.md](3-changed-members.md) § What The Model Is Told.
4. Run `bun run build`, the minified one verify does not run, and confirm main.js loads re2js inline rather than requiring it.
5. Run `bun run report:branch`, and fix what reports/priorities.md lists.

The build then hands over to its review. With the review's fixes in, it asks for an eval run, since commits 2 and 3 change what the model reads. It names every case that runs with search on:

- questions-about-my-notes: challenges-last-month, highlights-last-month, last-mornington-walk, massage-therapist, mornington-walk, recovery-by-tag and reflections-summary
- following-up: which-notes-swim
