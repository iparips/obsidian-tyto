---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Design Prompt

Handover to the session that designs it.

```text
Design docs/spec/2-active/2026-12-09e-searching-by-date. This is design only: write no production code and change nothing under src.

Read in order: 1-index.md, 2-requirements.md, 2-requirements-scenarios.md, 2-requirements-walkthrough.md, 3-decisions.md, 4-acceptance-criteria.md. D1 to D8 are settled; build on them, do not reopen them.

The change: the harness dates each daily note from the vault's daily-notes settings, grep_notes takes from and to and searches only the notes dated in that span, and resolve_date names a day's notes and reads rolling spans ("the last month", "the past 30 days", "October last year").

Load the sdd skill and run its Write Design workflow, plus code-generation before naming anything. Repo conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. The plugin has no logging, so drop design-format.md's Logging section. Nothing new reaches the panel beyond the grep's step line, so there is no views section.

Verify before trusting, as read on 2026-12-09:
- RelativeDateResolver (src/model/relative-date-resolver.ts) parses through chrono. On 2026-11-19 "the past 30 days" comes back as the single day 2026-10-20, and "October this year" or "October last year" as two dates.
- DateToolService says it reaches no vault and takes no turn state; D5 changes that.
- note-grep.ts caps excerpts at MAX_HITS 10 and paths at MAX_PATHS 50.
- FakeVault has no configDir or adapter; SampleVault drops daily-notes.json from the vault's files (sample-vault.ts:40).
- The vitest obsidian mock (src/testUtils/__mocks__/obsidian.ts) has no moment.

The decision with teeth: where note dating lives and how it reaches its callers. The settings are read from files under vault.configDir, so reading is async and vault-scoped, while grep_notes and resolve_date both need the dates within a turn. Say which package owns the dating, what lifetime its repository has, and how DateToolService and SearchToolsService get it without a collaborator threaded through every call.

Secondary: the resolver's rolling spans, which have to be caught before chrono reads them, and the assumed-year flag D8 adds to a result.

Plan the unit tests against src/search/tests/note-grep.test.ts and grep-request.test.ts, src/model/tests/relative-date-resolver.test.ts, and src/engine/tests/harness-tools-grep.test.ts and harness-tools-resolve-date.test.ts.

This is a prompt change: the search section and tool schemas move. The release-3 fixture must stay green, since search is off there.

Use bun run test and bun run typecheck, not bun run verify: verify reformats the whole repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
