---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Requirements

## Motivation

"What did I find challenging in the last month" is a grep over one month of daily notes. In the eval run of 2026-12-08T23-23-00Z it passed five of five, but the runs made 8 to 16 tool calls, and the longest sent about 136,000 prompt tokens to answer it.

Most of those calls go on reaching the span, not on searching it. The month crosses two folder trees: recent weeks under 1 - Journal/Weekly, older ones under 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec. The model has to discover that, spell both trees into a brace pattern, and choose which weeks fall in the month. Run 1 sent every grep twice, once per tree, and tried a range that cannot match, 1{0-30,0-31,1-01}*. The 11.6 KB search section of the prompt exists largely to teach this, and a cheap model follows it unevenly.

The harness can know a daily note's date where the model has to guess it. Obsidian's daily-notes settings give the folder and the date format, and in the sample vault the format "[Week-]WW/MM-DD-ddd" under "1 - Journal/Weekly" names every current note exactly. With a date per note, a span is a filter the harness applies, not a pattern the model builds.

This is the order the harness review settled on: cut what one question costs before cutting what earlier turns cost. The baseline to beat is the per-case spend from 2026-12-09d-counting-what-a-case-costs.

## In Scope

[2-requirements-walkthrough.md](2-requirements-walkthrough.md) runs the challenges question through what follows, call by call.

### A daily note has a date

- The harness reads the vault's daily-notes settings: folder and date format (D1). It reads them under the vault's own config folder, vault.configDir (Obsidian), not a hard-coded .obsidian.
- A note is dated when its path, from the end, matches the format. In the sample vault, 11-19-Thu.md under Week-47 matches whether it sits in the journal root or in the archive.
- Where the format carries no year, the year comes from the path (D2).
- A note that does not match the format but whose filename holds an ISO date, YYYY-MM-DD, is dated by that. It covers notes written before the format changed, since YYYY-MM-DD is Obsidian's default.
- A note that matches neither is undated. An undated note is never guessed at; it is left out of a date filter.
- A parsed date whose weekday disagrees with the weekday in its name is undated. Parsing alone does not check it, so the harness does.
- Where the vault has no daily-notes settings, no note is dated. A grep with from and to is then refused, saying why; every other call behaves as today.

### grep_notes takes a span

- grep_notes gains optional from and to dates. A grep with them searches only the daily notes dated within that span, inclusive (D3).
- Both are strings in YYYY-MM-DD, whatever the vault's own format, matching what resolve_date returns. Each covers its whole day; there are no times or time zones.
- from alone runs to today; to alone runs from the earliest dated note. Neither means no date filter, as today.
- A value that is not a real YYYY-MM-DD date, such as 2026-02-30 or "last month", is refused with the expected format, and so is a from later than to.
- A span combines with path_pattern and paths where those are sent: each narrows the other.
- The result says the span searched and how many dated notes fell in it. A grep with from or to returns up to 30 excerpts, a month of daily notes; a grep without keeps 10. The "showing the first N" line works as today past either cap (D4).
- The grep's step line names the span, rather than "the whole vault".

### The eval vault has the settings it needs

- The sample vault gains a core-plugins.json with the daily-notes plugin on, beside its daily-notes.json.
- FakeApp (Evals) gives its vault an adapter that reads both files. SampleVault (Evals) today reads daily-notes.json and drops it from the vault's files, so the harness would find nothing.

### resolve_date points at the notes

- For a span, such as "last month", resolve_date's answer names the span, as it does today, and says that grep_notes with from and to covers it in one call.
- For a single day, its answer names every dated note for that day, wherever it is filed, by its full path (D5). A path named this way counts as one the vault returned, so choose_note may offer it.

### The prompt follows the tools

- The search section tells the model to search a span with from and to rather than building a path pattern per folder. The glob rules for finding a dated note shrink to the cases a date cannot reach: notes with no date in their name, and vaults without daily-notes settings (D6).
- The release-3 prompt fixture is untouched: this changes only the search section and tool schemas, which a vault with search off does not see.

## Out Of Scope

- Dating notes by frontmatter, file creation time or modification time. The path is the one source the vault's own settings define.
- Weekly, monthly or other periodic notes, and the Periodic Notes plugin's settings. Daily notes first; the same parsing can follow if this works.
- Creating the daily note for a day that has none. That is 2026-09-20-creating-a-note.
- A span on glob_notes. Listing a span's notes without searching them can follow if the traces ask for it.

## Scenarios

In [2-requirements-scenarios.md](2-requirements-scenarios.md).

## References

### Task

- src/search/note-grep.ts - open first: the path filter a span filter sits beside, and MAX_HITS, the excerpt cap a month can pass
- src/model/resolved-date.ts and src/model/calendar-span.ts - what resolve_date returns for a day and for a span
- src/model/prompt/system-prompt-sections/search-section.ts - the glob and grep rules the span replaces in part
- src/engine/tools/tool-schemas.ts - grep_notes and resolve_date schemas
- src/testUtils/evals/vault/daily-notes-settings.ts and evals/vault/.obsidian/daily-notes.json - the sample vault's settings: SampleVault reads them and hands them to FakeApp.forCase for the daily-notes command
- evals/cases/questions-about-my-notes/challenges-last-month.yaml - the case the work is measured on

### Project

- [../2026-12-09d-counting-what-a-case-costs/1-index.md](../2026-12-09d-counting-what-a-case-costs/1-index.md) - the baseline this is judged against; build that first
- [../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md](../../1-upcoming/2026-12-09b-harness-review/3-ideas-1-to-5.md) - idea 2, resolve_date naming the daily note, which this spec takes in

### Architecture

- [docs/developer/architecture/6-reaching-a-note.md](../../../developer/architecture/6-reaching-a-note.md) - open when changing what counts as a path the vault returned
