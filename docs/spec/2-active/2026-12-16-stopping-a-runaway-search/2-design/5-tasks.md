---
created: 2026-12-16
updated: 2026-12-16
---

# Tasks: Stopping A Search Pattern That Would Freeze Obsidian

Each commit passes `bun run verify`. Fallow fails an export nothing uses, so the new files land in the same commit as their first caller.

1. Check two assumptions in [6-decisions.md](6-decisions.md) before writing code: run `bun run build` on a scratch matchInWorker (Search, new) and read its text in main.js, and run a scratch vitest test terminating a worker_threads Worker mid-match. Delete both. A failure goes back to the design.
2. The scan and its callers, one commit. Add src/search/pattern-scan/ per [3-interfaces.md](3-interfaces.md): scan-messages.ts, match-in-worker.ts, pattern-scan.ts, pattern-scanner.ts, blob-worker.ts and index.ts, with their tests, and re-export BlobWorker and PatternScanner (Search, new) from src/search/index.ts. Add InlineWorker, ThreadWorker and ScriptedWorker (Search, new) and pattern-scanners.ts to src/testUtils/search/. Change NoteExcerpt.countMatchesOutside, NoteGrep and TagReader (Search) per [4-changed-members.md](4-changed-members.md). SearchToolsService.grep (Engine) awaits the tag search before recording paths. Update every construction site that file lists, and HarnessToolsFactory.buildSearchTools (Wiring).
3. Tell the model. Replace grep_notes's pattern description with the text in [4-changed-members.md](4-changed-members.md) § What The Model Is Told.
4. Run `bun run report:branch`, and fix what reports/priorities.md lists.

The build then hands over to its review. With the review's fixes in, it asks for an eval run, since commit 3 changes what the model reads. It names every case that runs with search on:

- questions-about-my-notes: challenges-last-month, highlights-last-month, last-mornington-walk, massage-therapist, mornington-walk, recovery-by-tag and reflections-summary
- following-up: which-notes-swim
