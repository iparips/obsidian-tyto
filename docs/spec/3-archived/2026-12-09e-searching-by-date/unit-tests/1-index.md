---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Unit Tests

The unit test plan, one heading per production method the design adds or changes. Dates are fixed at Thursday 2026-11-19 unless a case says otherwise, and every vault is a FakeVault (testUtils) built with withDailyNotesFormat.

- [2-dating.md](2-dating.md) - DailyNoteFormat.dateOf and the year rules, DailyNoteFormatReader and DailyNoteFinder, in new test files under src/search/daily-notes/tests
- [3-span.md](3-span.md) - GrepRequest's span and DailyNoteSpan
- [4-grep.md](4-grep.md) - NoteGrep, SearchReport and the grep_notes tool, in the existing search and engine tests
- [5-turn-format-and-resolve-date.md](5-turn-format-and-resolve-date.md) - the format on the turn, the resolver and resolve_date
- [6-prompt-and-eval-vault.md](6-prompt-and-eval-vault.md) - the search section, the schemas and the eval vault

## What The Suite Keeps

- Every existing case in note-grep.test.ts, grep-request.test.ts and harness-tools-grep.test.ts passes unchanged: none sends from or to, and the new constructor parameters default.
- relative-date-resolver.test.ts changes five: "refuses a phrase holding no date at all" and "refuses a duration, naming the direction it lacks" take the new refusal text; the bare month and year cases resolve as spans rather than refusing, with the new second sentence; and the isoOf helper narrows on kind, since a span no longer fails.
- system-prompt.test.ts changes four: "tells the model to glob before guessing a filename", "sends a date the user spoke to resolve_date rather than working it out", "sends a resolved date to its week folder rather than into a pattern" and "still sends a question no word stands for to read the notes" each pin the new text.
- harness-tools-resolve-date.test.ts:126, "resolves against the current date", passes aTurnState(), since resolve takes TurnState. resolve stays synchronous: the finder reads no file.
- The release-3 fixture test passes with no change to release-3-prompt.txt.
