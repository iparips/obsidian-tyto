---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Reviews

## Requirements Review

2026-12-10: the reviewer said not ready on four checks. Every finding is fixed, and the stage is ready.

### Req-1: A multi-path read leaves its effect on edits unsaid [fixed]

readNote in src/engine/tools/harness-tools-service.ts records each read in turn.notesRead, which write_note requires, and returns one ProgressLine. Nothing said what a multi-path or skipped read records.

Fixed: In Scope says each returned note is recorded as read and a skipped one is not. How several progress lines ride one result, and what a repeated read means under ToolCall.isLookup, are left to the design.

### Req-2: Two matching-tags rules invite the child grep the spec stops [fixed]

search-section.ts tells the model to grep again with tags matching tags names, and to add them to a word's alternation. Once D3 lists the children, both rules push towards the grep and alternation the spec rules out.

Fixed: In Scope names both rules as changing, and References lists them.

### Req-3: The eval pass condition cannot be written in the case format [fixed]

tool-calls-parser.ts accepts no assertion that rules out a call by its arguments, and the sample vault carries only bare #reflection, on every October daily note.

Fixed: the case adds its notes through given.notes, passes on sources alone, and the no-child-grep check stays in 4-acceptance-criteria.md.

### Req-4: (2 matches, 1 shown) is false when both matches fit one excerpt [fixed]

A scratch grep over a short note with two matches returned both inside the 200-character excerpt, so the proposed wording would misreport it.

Fixed: D5 and In Scope now count matches outside the excerpt, (3 matches, 2 outside the excerpt), and leave a row unchanged when none are.

### Req-5: A Then line contradicts the note beneath it [fixed]

The long-note check required a separate read, then said answering without one also passed.

Fixed: the Then accepts either a separate read or an answer saying it left the note out, and the note is gone.

### Req-6: The journal skill quotes cannot be checked in the repo [fixed]

The quotes come from the user's vault skill, not the sample vault's.

Fixed: Motivation attributes them to the vault's journal skill as the run loaded it.

### Req-7: An assumption overlooks the prompt's existing #-less tag rule [fixed]

The prompt already says to add a tag without its # so a property matches. The run's tag-alone grep still sent #reflection.

Fixed: the assumption now says the tag-alone rule gains that instruction if a vault keeps the tag in properties.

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
