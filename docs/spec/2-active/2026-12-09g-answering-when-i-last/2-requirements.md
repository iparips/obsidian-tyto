---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Requirements

## Motivation

"Where was my last hike in a region" names no span. The answer is the newest dated entry that mentions the thing, but the harness gives the model nothing to tell it which hit is newest. A real-vault run on 2026-12-09 took 9 turn steps and 11 calls to answer it. About 4 steps would have done.

Where the steps went:

- Steps 2 to 4 went on finding the tag. The model ran list_tags and a broad grep in the same step, so the grep could not use what the listing returned. The one tag that answered the question, a hikes/region/walk tag on one note, was the 50th and last row the unfiltered listing showed. A vault with a few more tags would have cut it off.
- Of the first 10 grep hits, 5 were spec and skill notes under the vault's meta folder. Hits are ordered by path, so notes about the vault sort ahead of the journal and push the dated entries past the cap.
- Steps 6 to 8 went on checking that nothing newer existed. With hits ordered by path, the model could not trust that the dated hit it read was the newest, so it read an unrelated day and grepped the weeks after the hit twice more.

grep_notes already takes sort and order, but its fields are path, modified and matches. Modified time is when a note was last saved, not the day it records, so an archived week edited last night sorts as last night. The harness already dates a daily note from the vault's daily-notes settings, since 2026-12-09e-searching-by-date. That date is the order a "last" question wants.

## In Scope

### A grep can be ordered by the day a note records

- grep_notes gains a note_name_date sort field: the day a daily note records, read from its path as the daily-notes format names it, not when the file was saved. Descending puts the newest dated note first, and is the default where note_name_date is sent with no order.
- A note is dated as a span grep dates it, by DailyNoteFormat (Search). A note with no date sorts after every dated one, in path order among themselves, whichever direction was asked for (D2).
- A grep with no sort sent orders by modified, newest first, rather than by path (D1).
- With the daily-notes plugin off, no note is dated, so a note_name_date sort orders by path. The result says the notes could not be dated, rather than presenting path order as date order.
- Where any hit shown carries a year assumed by the rule a span grep uses, the result says the years were assumed. A span grep keeps today's test, any note the span admitted by an assumed year, and its text is unchanged.
- A note whose file name holds an ISO date, such as a spec named 2026-12-01 tag scheme, is dated by it, as a span grep dates it, and sorts among the entries.
- A dated hit's row names its date, YYYY-MM-DD, in both the excerpt and the paths_only form. The model reads the date off the row rather than parsing it out of a path.
- The caps stay as they are: 10 with excerpts, 30 for a span, 50 paths only.

### A grep can leave folders out

- grep_notes gains an optional exclude_path_pattern: a glob, in path_pattern's syntax, naming notes the grep does not read (D3). A hit under it is not counted in the total or the cap.
- It combines with path_pattern, paths and a span: each narrows what the others admit.
- A grep that excluded everything it would have read says so, naming the exclusion, as a narrowing that admits nothing does today.
- The step line names the exclusion beside the scope, so the panel shows what was left out.
- The model decides what to exclude from the vault instructions and the loaded skills (D5). The harness names no folder of its own.

### A grep names the tags its pattern matches

- A grep result ends with the vault tags whose names the pattern matches, each with its note count, as list_tags writes a row (D4). For hiking|otway it lists #hikes/otway/cape-loop - 1 note.
- Tags are matched with the grep's own expression, against the tag name without its #.
- At most 10 tags, the most-used first, with a line saying how many more matched.
- The tags sit under a fixed header line, matching tags:, present on every grep result. Where none match, the header carries none, matching tags: none, the text form of an empty list. The model then knows the vault has no tag for the topic, rather than wondering whether tags were checked.
- The tag lines come after the hits, and after a no-match line where the grep found no notes.
- A grep scoped by path_pattern, paths or a span still lists tags from the whole vault. A tag names a topic, not a place.

### The prompt asks for the newest hit

- The search section tells the model to answer a "last", "latest" or "most recent" question with one grep sorted by note_name_date, newest first, and to answer from the top dated hit it reads. It does not search the days after that hit again.
- The search section tells the model that a question about the user's own notes excludes the folders the vault instructions or a loaded skill describe as being about the vault itself, such as specs, skills and scripts. A question about how the vault or a skill works leaves them in (D5).
- The rule to call list_tags before the first topic grep is replaced by reading the tag lines a grep returns (D4). A tag found there is added to the next grep only where the first missed the entries it names.
- The Tagging rules count a grep's tag lines as a listing: a tag seen there this turn may be named or applied.
- An exclusion is the first narrowing to drop when a grep finds nothing: the model greps again without it before reporting the topic absent.
- The release-3 prompt fixture is untouched: only the search section and the grep_notes schema change, and a vault with search off sees neither.

### An eval case covers it

- A case in evals/cases/questions-about-my-notes asks for the last walk in Mornington with no span, against the sample vault's existing Saltmarsh Point and Kestrel Ridge entries.
- The sample vault gains a decoy under 0 - Meta, which its AGENTS.md already describes as vault automation: a note naming Mornington and both walks, edited recently enough to lead a default grep.
- It passes when the answer cites the Week-46 note alone. Its model-call count, one per turn step, is already recorded in the run's spend table, so a regression in steps shows there with no new case field.

## Out of Scope

- A Tyto setting naming folders to exclude. The vault's own instructions say which folders describe the vault (D5).
- Letting load_skill share a step with list_tags. Once a grep returns tags, the listing it would save is no longer needed.
- glob_notes. It keeps its sort fields, path, modified, and its path default, and gains no exclusion. The change of default applies to grep_notes alone.
- Dating topic notes, such as 09-28-pottery-day-1, whose names extend the daily format. See the assumption in [3-decisions.md](3-decisions.md).

## References

### Task

- src/search/note-grep.ts - open first: where hits are scanned, sorted and capped, and where SORT_KEYS gains a date key
- src/search/models/result-order.ts - the sort fields and each field's default direction, shared with glob_notes
- src/engine/tools/search-tools-service.ts - where the GrepRequest and ResultOrder are built, and where turn.dailyNoteFormat reaches a grep
- src/search/models/grep-request.ts - scopeDescription and narrows, which the step line and the excluded-everything message read
- src/search/models/search-hit.ts - describe(), which writes an excerpt row and where its date goes
- src/engine/progress-line.ts - grepped, the step line that names the exclusion
- src/search/search-report.ts - the result text, where the paths_only row, the assumed-year line and the tag lines go
- src/search/tag-reader.ts - the tag tally, private today, and findTags, which filters by substring rather than by expression
- src/engine/tools/tool-schemas.ts and src/model/prompt/system-prompt-sections/search-section.ts - the grep_notes sort enum and the list_tags-first rule
- evals/cases/questions-about-my-notes/mornington-walk.yaml - the case the new one sits beside, with the vault notes it uses

### Project

- [2026-12-09e-searching-by-date](../../3-archived/2026-12-09e-searching-by-date/1-index.md) - open when deciding how a note is dated: the format, the year rule and when a note counts as undated

### Architecture

- [docs/developer/evals/5-writing-a-case.md](../../../developer/evals/5-writing-a-case.md) - open when writing the eval case
