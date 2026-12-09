---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Walkthrough

The challenges question on the sample vault, run end to end once grep_notes takes a span: four or five calls, against 8 to 16 tool calls in the eval run of 2026-12-08T23-23-00Z.

## What the model does

The user asks "What did I find challenging in the last month?" on 2026-11-19.

1. Loads the journal skill, `load_skill("journal")`, as the vault's skill rules require before any search of dated notes.
2. Resolves the phrase, `resolve_date("the last month")`, which answers that it names 2026-10-19 to 2026-11-19, and that grep_notes with from and to searches every day in it.
3. Sends one grep for the whole span, with no path pattern, no brace list of weeks, and no second grep for the archive:

   ```json
   {
     "pattern": "challeng|hard|difficult|struggl|tough",
     "from": "2026-10-19",
     "to": "2026-11-19",
     "applicable_skills": ["journal"]
   }
   ```

4. Reads one or two notes only where the excerpts do not already answer, or sends a second span grep with other words.
5. Answers with answer_from_search, citing the notes the grep returned.

## What the harness does on the grep

1. Checks the arguments. A missing pattern is refused, per 2026-12-09c-refusing-a-missing-argument. from and to must be real YYYY-MM-DD dates with from no later than to, and the vault must have daily-notes settings. Anything else is refused with its reason.
2. Lists the vault's markdown files, paths only, from the vault (Obsidian).
3. Dates each path:
   1. Takes as many trailing path segments as the format has, and parses them strictly with the vault's format.
   2. Failing that, takes a YYYY-MM-DD in the filename.
   3. Failing both, the note is undated and outside any span.
   4. Rejects a date whose weekday disagrees with its name, and sets the year from a year folder or else by the weekday rule (D2).
4. Keeps the notes dated from to to, inclusive, then narrows by path_pattern or paths where sent.
5. Greps the kept notes as NoteGrep (Search) does today, case-insensitive, but with up to 30 excerpts rather than 10, since a span was sent.
6. Reports:
   - The result names the span, how many dated notes it held, how many matched, the excerpts, and "showing the first N" past the cap.
   - The step line names the span, such as "Grepped challeng|hard|... in 2026-10-19 to 2026-11-19", followed by the note count as the line gives it today.
   - The paths it returns count as found by search, so answer_from_search may cite them and choose_note may offer them.

## Where today's calls go

| Today                                               | With a span                      |
| --------------------------------------------------- | -------------------------------- |
| Glob both folders to learn where the weeks are      | Not needed                       |
| Build a brace pattern of week folders per folder    | from and to                      |
| One grep per folder, repeated for each new word     | One grep with every word at once |
| Refusals for a missing applicable_skills or pattern | Fewer, as the call is simpler    |

A span does not stop the model repeating a grep with new words. The per-case spend from 2026-12-09d-counting-what-a-case-costs shows whether it still does.
