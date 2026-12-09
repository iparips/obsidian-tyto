---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Dating A Note

Where dating lives, how search/daily-notes turns a path into a date, and what the eval vault and the test doubles need for it. Signatures are in [5-interfaces-dating.md](5-interfaces-dating.md).

## Where Dating Lives

Dating is the search package's, in a new folder, search/daily-notes. It turns a vault path into a date, which is reading notes; search already imports obsidian's Vault, and moment comes from the same package. Search's root holds seven files and models, so the seven new files take a folder of their own.

The format lives for one turn, per D9. TurnRunnerFactory.build already awaits the skill list before it builds the turn; it awaits DailyNoteFormatReader.read beside it, and hands the result to TurnRepository. Every call in the turn then dates notes with the same format, and an edit to the settings reaches the next turn, as maxTurnSteps does.

No new repository holds it. The format is an immutable value, and TurnRepository, which already dies with the turn, holds it as a readonly field. TurnState exposes it, since TurnState is what every tool already receives, so no method gains a parameter for it.

- TurnRunnerFactory takes the reader as an appended constructor parameter, defaulting to null, as noteOpener does. Null reads nothing and dates no note.
- It reads only where HarnessToolsService.hasSearchEnabled is true. A vault with search off is offered neither tool and reads no file.
- DateToolService takes DailyNoteFinder (Search, new), appended and defaulting to null, to list the notes dated a day. Its resolve gains TurnState for the format and for the paths it records.
- SearchToolsService needs no new collaborator, only the turn's clock, nowFn, as DateToolService already has. The year rules and "from alone runs to today" both take today, and an eval pins it through EngineFactory's nowFn.
- EngineFactory (Wiring) builds the reader and the finder over app.vault, passing the reader to buildTurnFactory and the finder to buildHarnessTools.

## Reading The Settings

DailyNoteFormatReader.read (Search, new) reads two files through vault.adapter, under vault.configDir:

1. core-plugins.json. Missing, unreadable or not JSON answers null. The plugin is on when the file is an object holding "daily-notes": true, or a list holding "daily-notes".
2. daily-notes.json. Missing answers Obsidian's default format, YYYY-MM-DD. A missing or empty format key also takes the default. A file that is not JSON answers null.

Null means the vault dates no notes. The folder key is never read: a note is dated by its path's tail wherever it is filed, which is what lets the archive keep its dates.

## Dating A Path

DailyNoteFormat.dateOf (Search, new) answers a NoteDate (Search, new) or null.

1. Take as many trailing segments as the format has: one more than the slashes outside its [literal] parts. Strip .md.
2. Where the format has a year token, parse the tail strictly in the format, and keep the date if it round-trips.
3. Otherwise ask NoteYearRule (Search, new) which years to try. For each in order, parse the tail with that year spliced on, tail + " " + year against format + " YYYY", strictly. Keep the first that parses, passes CandidateYears' latest date where there is one, and round-trips.
4. Where nothing is kept, look for YYYY-MM-DD in the filename and parse that strictly. A real date is the note's date, with no year assumed.
5. Otherwise the note is undated.

### Why The Year Is Spliced In

Moment 2.31.0 behaves differently with and without a year in the input, as a scratch run on 2026-12-09 showed:

- With no year, it fills the system clock's year and checks no weekday. "Week-47/11-19-Fri" parses as a valid Thursday, and "02-29" is invalid in any non-leap system year.
- With a year, it checks the weekday: "Week-47/11-19-Fri 2000" is invalid, flagged weekdayMismatch, and "Week-09/02-29-Thu 2024" is valid.

Parsing once without a year would lose every 29 February and tie the result to the system clock. Splicing each candidate year keeps the turn's today in charge and lets moment reject a wrong weekday.

### The Round Trip Checks The Week

A kept date must also format back, in the vault's format, to the exact tail. Moment never checks a week token: "Week-01/11-19-Thu 2026" parses. The round trip catches a wrong week number, and any other token moment parses loosely, in the locale's own names.

### The Years To Try

| The format or path holds      | Years tried, in order                                                         | Year assumed |
| ----------------------------- | ----------------------------------------------------------------------------- | ------------ |
| A year token                  | The parsed year, step 2                                                       | No           |
| No year token, a year folder  | The last four-digit segment before the tail                                   | No           |
| Neither, and a weekday token  | Today's year, then minus one, plus one, minus two, and so on to minus 28      | No           |
| Neither, and no weekday token | Today's year plus one, downward to minus 8, none later than today plus 7 days | Yes          |

The third row is D2's weekday rule. Two years sharing a weekday for one date are at least five years apart, so nearest year is nearest date; 28 years reach a 29 February. The fourth is D8: on 2026-11-19, 11-20 is tomorrow, 11-27 is last year, and on a January day 12-04 is last December. Eight years back reach the last 29 February.

Year tokens are the Y, G and g families; weekday tokens are the d and E families. A week token alone does not stop the year being assumed.

Today is the turn's instant from nowFn, never the system clock, so a pinned eval date holds after the real year turns.

## The Span Filter

DailyNoteSpan.of (Search, new) checks the arguments in the walkthrough's order and refuses with these reasons:

| Case                    | Reason                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| A value not a real date | from "last month" is not a date written YYYY-MM-DD, such as 2026-10-19. Send the dates resolve_date gave, not the user's words.            |
| from later than to      | from 2026-11-19 is later than to 2026-10-19; send the earlier day as from.                                                                 |
| from alone, after today | from 2026-12-01 is later than today, 2026-11-19, which a span with no to runs up to; send a from on or before today.                       |
| No format               | This vault dates no notes, because the Daily notes core plugin is off, so from and to cannot be applied. Search with path_pattern instead. |

Neither value answers null without looking at the format, so an ordinary grep is never refused. from alone runs to today; to alone runs from no lower bound, which is the earliest dated note. Comparison is on the YYYY-MM-DD strings, so there are no times or time zones.

GrepRequest.selectAdmitted (Search) applies the two narrowings it already intersects, then asks DailyNoteSpan.findDatedIn for the dates of what they left. Each path is dated once, and the dates say whether any year was assumed. NoteGrep.find (Search) filters paths before reading, as it does now, so a span costs a pass over paths and reads only the notes in it.

### What The Result Says

- SearchReport.ofSpanGrep (Search, new) leads with "searched the 31 daily notes dated 2026-10-19 to 2026-11-19" where anything matched. A miss keeps ofGrep's own line, which already counts the notes read.
- A span that admits no note reads "no daily notes are dated 2026-10-19 to 2026-11-19, so nothing was read for the pattern". It skips ofGrep's glob diagnosis, which reads the scope as a pattern.
- Where any admitted note's year was assumed, a line follows: "These daily notes' names carry no year, so each was given the latest such day up to a week from today. Tell the user the years were assumed."
- GrepRequest.scopeDescription names the span, then " under " and the path pattern, or " among N named notes". The step line takes it unchanged through ProgressLine.grepped (Engine).

## The Eval Vault And The Test Doubles

- evals/vault/.obsidian/core-plugins.json holds {"daily-notes": true}.
- SampleVault (Evals) globs both .obsidian files and keeps them as config files by name, instead of deleting daily-notes.json at sample-vault.ts:40. They stay out of the notes and out of the modified.yaml check, as now. It gains getConfigFiles.
- FakeApp.forCase (Evals) takes the config files, appended and defaulting to none, and writes each to its vault with withConfigFile. turn-driver.ts:36 passes them; engine-factory.test.ts and fake-app.test.ts need no change.
- FakeVault (testUtils) gains configDir, ".obsidian" unless withConfigDir sets another, an adapter backed by the existing FakeAdapter (testUtils), withConfigFile, and withDailyNotesFormat, which writes both files with the plugin on.
- The obsidian mock exports moment from the moment package. package.json gains moment 2.31.0 as a dev dependency, the version obsidian itself depends on. The bundle is unchanged: obsidian is external, and Obsidian supplies moment at runtime.
