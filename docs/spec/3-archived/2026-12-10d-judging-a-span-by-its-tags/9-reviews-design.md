---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Design Reviews

## Design Review

2026-12-10: the reviewer said not ready on three checks: commits green, stale-doc text and unit-test coverage. Every finding is fixed, and the stage is ready.

### Des-1: A field initialiser breaks read_note in the bundled plugin [fixed]

The design built NoteReadToolService in a field initialiser reading this.noteReader. bun build emits initialisers before parameter properties are assigned, so the shipped plugin passes undefined while tsc and vitest pass. Confirmed with a scratch bun build: Inner { x: undefined }.

Fixed: design/3-read-note-interfaces.md assigns the field in the constructor body and says why. 7-tasks.md commit 3 adds a build:dev read in a dev vault.

### Des-2: The 4-the-turn.md text miscounts folders with subfolders [fixed]

Only turn holds subfolders today (4-the-turn.md:133-134 says two). With tools/note-reading it becomes two, not three.

Fixed: design/7-docs.md keeps the sentence and adds only the table row.

### Des-3: The unit-test plan misses TextResult's constructor and NoteExcerpt.around [fixed]

Both change, and neither had a heading; 7-tasks.md did not name notes-read-report.test.ts.

Fixed: headings added in unit-tests/3-results-and-schema.md and unit-tests/4-search-and-prompt.md, and 7-tasks.md names every new test file by commit.

### Des-4: Two counts and one claim are off [fixed]

HarnessToolsService has 19 construction sites, not 17. The no-word bullet's second-to-last line changes; only the asserted substring survives.

Fixed: the count reads 19, and design/5-prompt.md says the asserted string survives rather than the lines.
