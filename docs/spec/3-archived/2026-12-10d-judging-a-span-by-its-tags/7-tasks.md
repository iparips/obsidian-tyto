---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Build Order

Each commit leaves bun run test and bunx tsc --noEmit green on its own. Run bun run verify before each commit, and commit what its prettier pass reformats outside the change as a separate whitespace commit (CLAUDE.md).

1. Matching tags with and without #. TagReader.findTagsMatching (Search) and its tests, per [design/4-search.md](design/4-search.md).
2. The outside-the-excerpt count. NoteExcerpt.countMatchesOutside, SearchHit's new parameter and describe, NoteGrep.scan (Search), and their tests. note-excerpt.test.ts tests around before its window moves into the shared helper. Existing grep expectations whose notes hold a match past the excerpt gain the clause; any that do are named in the commit message.
3. Move the read, behaviour unchanged. NoteReadToolService and NotesReadReport.buildNoteText (Engine Tools) take today's readNote, still on path, and HarnessToolsService delegates, assigning the service in its constructor body. Every existing test passes untouched; notes-read-report.test.ts gains the buildNoteText cases. Run bun run build:dev and read one note in a dev vault, since the suite cannot see the bundle's field order. Add the 4-the-turn.md row from [design/7-docs.md](design/7-docs.md).
4. Several progress lines from one result. TextResult.publishingEach and ToolDispatcher.publishFurtherProgressLines (Engine), with the harness-results test. Nothing builds one yet, so behaviour is unchanged.
5. read_note takes paths. The schema, NoteReadOutcome, NotesReadReport.buildResult, readNotes, harness-tools-read-several.test.ts, edit-engine-read-several.test.ts, the buildResult cases in notes-read-report.test.ts, and the existing tests moved from path to paths. Add the 6-reaching-a-note.md text.
6. The prompt. The search section rules from [design/5-prompt.md](design/5-prompt.md) and their system-prompt tests. release-3-prompt.txt stays as it is; a red fixture test means a line went outside the search section.
7. The eval case and the user guide row. Add the case from [design/6-eval-case.md](design/6-eval-case.md) and the 2-using-tyto.md row. Add its id to the list in src/testUtils/evals/case/tests/seed-cases.test.ts, which names every seed case. Run the Evals workflow in GitHub Actions, never locally, and read every questions-about-my-notes run log.
