---
created: 2026-12-16
updated: 2026-12-16
---

# Tasks: Stopping A Search Pattern That Would Freeze Obsidian

Each commit passes `bun run verify`. Fallow fails an export nothing uses, so the new files land with their first caller.

1. The scan and its doubles. Add src/search/pattern-scan/ per [3-interfaces.md](3-interfaces.md): scan-messages.ts, match-in-worker.ts, pattern-scan.ts, pattern-scanner.ts and blob-worker.ts, with their tests. Add InlineWorker, ThreadWorker, ScriptedWorker and pattern-scanners.ts to src/testUtils/search/.
2. Route the grep and the tag search through it, in the same commit as 1 if fallow flags the exports. Change NoteExcerpt.countMatchesOutside, NoteGrep and TagReader (Search) per [4-changed-members.md](4-changed-members.md). SearchToolsService.grep (Engine) awaits the tag search before recording paths. Update every construction site that file lists, and the wiring.
3. Tell the model. Replace grep_notes's pattern description with the text in [2-design.md](2-design.md) § What The Model Is Told.
4. Run `bun run report:branch`, and fix what reports/priorities.md lists.

The build then hands over to its review. With the review's fixes in, it asks for an eval run naming questions-about-my-notes/recovery-by-tag and questions-about-my-notes/highlights-last-month, the two cases that call grep_notes, since commit 3 changes what the model reads.
