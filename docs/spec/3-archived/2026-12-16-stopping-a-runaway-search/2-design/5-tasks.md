---
created: 2026-12-16
updated: 2026-12-16
---

# Tasks: Stopping A Search Pattern That Would Freeze Obsidian

Each commit passes `bun run verify`. Fallow fails an export nothing uses, so PatternShapeChecker, PatternRepeat and CHOICE_LIMIT (Search, new) land in the same commit as their first caller.

1. Undo re2js, one commit. Take note-grep.ts, tag-reader.ts, search-tool-schemas.ts, package.json, bun.lock and the three test files back to origin/main's text, delete src/search/search-pattern.ts and its test, then run `bun install --frozen-lockfile`.
2. Check the shape, one commit. Add src/search/pattern-repeat.ts and src/search/pattern-shape-checker.ts with their tests, per [3-changed-members.md](3-changed-members.md). Call the check from NoteGrep.find and TagReader.compiled (Search), and add their tests and the harness test per [4-unit-tests.md](4-unit-tests.md).
3. Tell the model. Add the sentence in [3-changed-members.md](3-changed-members.md) § What The Model Is Told.
4. Run `bun run report:branch`, and fix what reports/priorities.md lists.

The build then hands over to its review. With the review's fixes in, it asks for an eval run, since commits 2 and 3 change what the model reads. It names the cases known to call grep_notes, since search is on in every case:

- questions-about-my-notes: challenges-last-month, highlights-last-month, last-mornington-walk, massage-therapist, mornington-walk, recovery-by-tag and reflections-summary
- following-up: which-notes-swim
