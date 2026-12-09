---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Decisions

## Requirements

### Decisions

### D1: Where do the daily-notes settings come from? [resolved 2026-12-09]

Resolved 2026-12-09: read .obsidian/daily-notes.json, as recommended.

The core daily-notes plugin keeps its folder and format on app.internalPlugins, which is not in Obsidian's public API. The Periodic Notes community plugin keeps its own.

| Option                                                    | Cost                                                                                                   |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Read the core plugin's options through internalPlugins    | Undocumented; may change in an Obsidian release; no community-review rule against reading it found yet |
| Read .obsidian/daily-notes.json through the vault adapter | A file Obsidian writes; still undocumented, but a file read rather than an internal object             |
| Core plugin, then Periodic Notes, then nothing            | Covers more vaults; two undocumented shapes to keep working                                            |
| A Tyto setting for folder and format                      | Documented and testable; the user types what Obsidian already knows                                    |

Recommend reading .obsidian/daily-notes.json through the adapter: a file is easier to fake in the evals than a live internal object. Where core-plugins.json has the daily-notes plugin on but the file or a key is missing, Obsidian's defaults apply, as DailyNotesSettings (Evals) already does: the vault root and YYYY-MM-DD. With the plugin off, there are no dates. Periodic Notes can follow if users ask.

### D2: Where does the year come from when the format has none? [resolved 2026-12-09]

Resolved 2026-12-09: both, as recommended. The weekday rule takes the year nearest the turn's today, ahead or behind, so a note made a day ahead, such as 11-20-Fri on 2026-11-19, is 2026-11-20 rather than six years back.

The sample vault's format, "[Week-]WW/MM-DD-ddd", names month, day and weekday but no year. An archived note's path carries the year as the folder 2026; a current note's does not.

| Option                                                         | Cost                                                                                      |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A four-digit folder segment in the path, else the current year | Simple; a note from last December still in the journal root reads as this year            |
| The most recent year, up to today, whose date has that weekday | Right for any note under about six years old; wrong for an older note with no year folder |
| Both: a year folder where present, else the weekday rule       | Two rules to test; right in every case the sample vault has                               |

Recommend both. The weekday rule covers the current folder across a new year, and the year folder covers the archive.

### D3: A span on grep_notes, or notes from resolve_date? [resolved 2026-12-09]

Resolved 2026-12-09: from and to on grep_notes, as recommended.

| Option                                     | Cost                                                                         |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| from and to on grep_notes                  | One call searches a span; one more argument on a tool the model already uses |
| resolve_date returns the span's note paths | No grep change; a month is 31 paths in the result, then a grep with paths    |
| Both                                       | Two ways to do one thing, which the prompt then has to rank                  |

Recommend from and to on grep_notes: the traces show the model reaching for grep, and one call is the point.

### D4: Does a span raise the excerpt cap? [resolved 2026-12-09]

Resolved 2026-12-09: raise it to 30 for a grep with from or to. Reflecting on a past month is a common request, and 10 excerpts leave most of a month's notes unseen. A grep without a span keeps 10.

NoteGrep (Search) returns at most 10 hits with excerpts. A month of reflections can match 30 notes.

| Option                                       | Cost                                                  |
| -------------------------------------------- | ----------------------------------------------------- |
| Keep 10, as today                            | The model greps narrower or reads more; one more call |
| Raise it for a span grep, to a month's worth | A bigger result in the turn's history                 |

Recommend keeping 10, with the "showing the first N" line and sort: matches that exist today, then judging from the eval numbers whether to raise it.

### D5: Does a day's note count as found by search? [resolved 2026-12-09]

Resolved 2026-12-09: yes, through choose_note as today.

| Option                                                  | Cost                                                                  |
| ------------------------------------------------------- | --------------------------------------------------------------------- |
| Yes: choose_note may offer it, and the user confirms it | The current rule holds: the user picks a note before it is written to |
| A date the user spoke opens the note without asking     | One step fewer; a misheard date writes to the wrong day               |

Recommend yes, through choose_note as today: a misheard date is the failure voice makes likely.

### D6: How far does the search section shrink? [resolved 2026-12-09]

Resolved 2026-12-09: as recommended. The rules for reaching a dated note by listing its week folder, and for never spelling a date into a pattern, give way to one rule: resolve the phrase, then grep with from and to. The glob syntax rules stay, for undated notes and vaults without settings.

Recommend replacing the rules for globbing a dated note with one rule for spans, keeping the glob rules for undated notes and for vaults without settings, and measuring the result against the baseline before cutting further.

### D7: What span does "the last month" name? [resolved 2026-12-09]

Resolved 2026-12-09 by the user: "the last month", "last month" and "the past month" all name one month back to today, so on 2026-11-19 they are 2026-10-19 to 2026-11-19. "The past N days" and "the last N weeks" name rolling spans to today.

resolve_date reads "the last month", "last month" and "in the last month" alike today, as the calendar month before: on 2026-11-19, October, 2026-10-01 to 2026-10-31. "The past 30 days" resolves wrongly, to the single day 2026-10-20. The walkthrough and the month scenario assumed the 30 days to 2026-11-19.

| Option                                                                                                 | Cost                                                                                     |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Calendar month for all three, as today; the walkthrough and scenario move to October                   | No resolver change; on 19 November, "the last month" skips the first 19 days of November |
| "The last month" and "the past month" name the 30 days to today; "last month" stays the calendar month | Matches how the phrase is meant; two readings a misheard word can swap                   |
| As the second, and "the past N days" and "the last N weeks" name rolling spans too                     | Fixes the single-day bug as well; the most resolver work                                 |

Recommend the third. "What did I find challenging in the last month" means the recent stretch, and the single-day reading of "the past 30 days" is a bug the span grep would otherwise inherit.

### D8: Which year does a note get when the format names neither year nor weekday? [resolved 2026-12-09]

Resolved 2026-12-09 by the user: the most recent date on or before today, or up to 7 days ahead of it, so a note made ahead of its day keeps its day. On a January day, 12-04 is last December; on a February day, 01-02 is this January; on 2026-11-19, 11-20 is tomorrow. Any result that dates a note this way tells the model the year was assumed, so it can say so to the user.

A format such as MM-DD with no year folder falls outside both of D2's rules.

| Option                                    | Cost                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| Undated                                   | Never wrong; such a vault cannot search by date at all                       |
| The current year                          | Simple; a December note read in January is dated eleven months ahead         |
| The year that puts the date nearest today | A December note read in January is last December; wrong only past six months |

Recommend the nearest year, as D2's weekday rule already does when it has a choice.

### Assumptions

- The format string is a moment format, and the obsidian package's moment parses it on desktop and mobile. If a format uses tokens moment cannot parse back, those vaults get no dates rather than wrong ones.
- Obsidian sets moment's locale to the app language, so a non-English vault names weekdays in that language. The harness parses with the obsidian package's moment, so the weekday check reads them in the same locale.
- Obsidian may write daily-notes.json only once the settings are changed, leaving the defaults to apply until then. Not yet checked in a live vault.
- Archived notes keep their daily-note filename and their week folder, as the sample vault's do. A vault that renames notes on archiving gets no dates for them, and they fall back to path patterns.

## Design

### Decisions

### D9: How long does the daily-notes format live once read? [resolved 2026-12-09]

Resolved 2026-12-09 by Ilya: read once per turn. Fewer reads and nothing lost, at the cost of slightly more code. TurnRunnerFactory reads it as the turn opens, with search on, and TurnRepository holds it for every call in the turn.

| Option                                                     | Cost                                                                                                |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Read per call, held by both tool services                  | Two small file reads per span grep or resolved day; no state, no TurnState change                   |
| Read once per turn in TurnRunnerFactory, held on TurnState | One read per turn with search on; TurnRepository, TurnState and aTurnState change                    |
| Read once per session, cached until either file changes    | Fewest reads; a vault event subscription and invalidation to test                                    |

### D10: Should resolve_date report a span as an answer rather than as a failure? [resolved 2026-12-09]

Resolved 2026-12-09 by Ilya: report it as an answer. Once a span is something grep_notes searches in one call, resolving one is not a failed call, so the model and the panel should see it as resolved. CalendarSpan joins the resolution union as its own state, and the step line reads "Resolved the last month - 2026-10-19 to 2026-11-19".

Asked "the last month", resolve_date cannot return a single date. Today it replies through the path it uses for a phrase it cannot read, carrying the span in the text, so the panel shows "Refused resolve_date" and the turn counts a failed call.

| Option                           | What the panel shows                                 | Cost                                                                      |
| -------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Keep the failure path, as today  | "Refused resolve_date" for every span                | Nothing new; a correct answer looks like a failure                        |
| Report a span as an answer       | "Resolved the last month - 2026-10-19 to 2026-11-19" | A third kind of result in the resolver; tests re-pinned                   |

### Assumptions

- core-plugins.json is either an object of plugin ids to booleans or a list of enabled ids, and a vault with no core-plugins.json has the plugin off. If Obsidian treats a missing file as its defaults, which include daily notes, such a vault cannot search by date until a core plugin is toggled.
- A daily-notes.json that is not JSON dates no notes, rather than taking the defaults. If Obsidian falls back to defaults instead, the harness is stricter than the app, which costs date search on that vault and never a wrong date.
- A YYYY-MM-DD anywhere in a filename dates the note, so a meeting note named for its day joins a span. The requirements say a filename that holds an ISO date; if this widens spans with notes the user did not mean, the fallback narrows to a name that is the date alone.
- Dating every markdown path per span grep is cheap enough. Each daily-note-shaped tail costs a strict moment parse and a format per candidate year. If a large vault makes a span grep slow on a phone, caching each path's date for the session is the answer.
