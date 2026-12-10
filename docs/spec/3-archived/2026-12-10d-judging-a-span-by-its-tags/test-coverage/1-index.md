---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Test Coverage

Every new branch has a direct unit test; the two gaps are judgement the suite cannot reach, and one write-after-read path covered only through the repository it records into.

Markers: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-search.md](2-search.md) - TagReader, NoteExcerpt, SearchHit and NoteGrep (Search)
- [3-read-note.md](3-read-note.md) - NoteReadToolService, NotesReadReport, TextResult, ToolDispatcher, the read_note schema and SearchSection

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Dispatcher["ToolDispatcher [Engine]<br/>publishFurtherProgressLines, new"]
    Harness["HarnessToolsService [Engine Tools]<br/>execute routes read_note"]
    Reading["NoteReadToolService [Engine Tools, new]<br/>readNotes"]
    Report["NotesReadReport [Engine Tools, new]<br/>buildNoteText, buildResult"]
    Text["TextResult [Engine Tools]<br/>publishingEach, new"]
    Grep["NoteGrep [Search]<br/>scan passes the outside count"]
    Excerpt["NoteExcerpt [Search]<br/>countMatchesOutside, new"]
    Hit["SearchHit [Search]<br/>describe"]
    Tags["TagReader [Search]<br/>findTagsMatching"]
    Prompt["SearchSection [Model Prompt]<br/>rules"]

    Dispatcher --> Harness
    Dispatcher --> Text
    Harness --> Reading
    Reading --> Report
    Reading --> Text
    Grep --> Excerpt
    Grep --> Hit
```

Arrows: uses-relationship (client to supplier).

## Gaps

- The prompt rules are asserted as text only; whether the model follows them is the Evals run and 4-acceptance-criteria.md.
- A write_note after a read of several is not driven end to end. The unit tests assert each note lands in notesRead, which is what write_note reads.
