---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Unit Tests

One heading per production method the design changes, with the test file each lands in. Tests use src/testUtils: FakeVault (withNote, withTags), aTurnState and aToolCall.

- [2-read-note.md](2-read-note.md) - NoteReadToolService and NotesReadReport
- [3-results-and-schema.md](3-results-and-schema.md) - TextResult, ToolDispatcher and the read_note schema
- [4-search-and-prompt.md](4-search-and-prompt.md) - NoteExcerpt, SearchHit, NoteGrep, TagReader and SearchSection

The harness tool tests live in src/engine/tests, as harness-tools-read.test.ts does, not in src/engine/tools/tests. The new classes' own tests sit in src/engine/tools/note-reading/tests.
