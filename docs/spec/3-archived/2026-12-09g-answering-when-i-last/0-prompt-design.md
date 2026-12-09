---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Design Prompt

Hands the design to a fresh session. Spent once the design lands; kept for the record.

```text
Design the spec in docs/spec/2-active/2026-12-09g-answering-when-i-last. This is design only: write no production code and change nothing under src/ or evals/.

Read 1-index.md, 2-requirements.md, 3-decisions.md, then 4-acceptance-criteria.md. D1 to D5 are resolved; implement them, do not reopen them. D1 (default sort is modified, newest first) went against the recommendation, deliberately.

The change: grep_notes gains a note_name_date sort, newest first and undated last, an exclude_path_pattern, and a matching tags: block on every result; the search section asks for the date sort on a "last" question, excludes vault-describing folders on questions about the user, and drops the list_tags-first rule.

Load the sdd skill and run its Write Design workflow, which ends with the stage review and the build handover. Load code-generation before naming anything. Repo conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. The plugin has no logging, so drop design-format.md's Logging section.

Verify before trusting, read 2026-12-09:
- ResultOrder (Search) is shared with glob_notes, and its default comes from ResultOrder.of with no sort. A grep-only default must not move glob's.
- NoteGrep (Search) has no DailyNoteFormat; it reaches a grep through turn.dailyNoteFormat in search-tools-service.ts. Dating a hit for the sort means passing the format in.
- TagReader (Search) keeps its tally private and filters by substring. The tag block needs the tally with the grep's expression.
- The ASSUMED_YEAR line is written only by SearchReport.ofSpanGrep.

The decision with teeth is where the date lives. Dating every hit to sort it is the same work as a span grep's findDatedIn. The design should say whether a hit carries its NoteDate through SearchHit, or the date is a sort key computed beside it as modified is in DatedHit, and keep one dating path for both.

Secondary: the eval case and its decoy note, and the prompt text. Prompt wording is a behaviour change: the acceptance criteria are where it is judged.

Plan unit tests against src/search/tests/note-grep.test.ts, result-order.test.ts, search-report.test.ts, grep-request.test.ts, tag-reader.test.ts, and src/engine/tools/tests/tool-catalogue.test.ts for the schema.

Run bun run test and bun run typecheck rather than bun run verify: verify reformats the whole repo.

Where the spec is wrong against the code, say so and fix the spec, rather than designing around it.
```
