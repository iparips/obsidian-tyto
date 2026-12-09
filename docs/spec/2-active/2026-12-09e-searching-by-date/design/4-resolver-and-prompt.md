---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Resolver, Answer And Prompt

What resolve_date reads, what it answers, and the text the model is given. Signatures are in [6-interfaces-changes.md](6-interfaces-changes.md).

## Spans Caught Before Chrono

RelativeDateResolver.resolve (Model) asks SpanPhraseReader.findSpan (Model, new) first, and only a phrase it does not recognise reaches chrono. Chrono cannot be steered here: on 2026-11-19 it reads "the past 30 days" as the one day 2026-10-20, "the last 2 weeks" as 2026-11-05, and "October last year" as 2026-10-01 and 2025-11-19.

| Phrase, anywhere in the text                             | Span on 2026-11-19         | Built by                      |
| -------------------------------------------------------- | -------------------------- | ----------------------------- |
| the last month, last month, the past month, past month   | 2026-10-19 to 2026-11-19   | CalendarSpan.ofRolling, new   |
| the past 30 days, the last 30 days, past 30 days         | 2026-10-20 to 2026-11-19   | CalendarSpan.ofRolling, new   |
| the past two weeks, the last 2 weeks                     | 2026-11-05 to 2026-11-19   | CalendarSpan.ofRolling, new   |
| October this year, October of this year                  | 2026-10-01 to 2026-10-31   | CalendarSpan.ofMonth          |
| October last year, October of last year                  | 2025-10-01 to 2025-10-31   | CalendarSpan.ofMonth          |

- Matching ignores case. N is digits, or a number word from one to twelve.
- A rolling span starts N days, 7N days or one calendar month before today, and ends today. The first day is today minus the length, so "the past 30 days" holds 31 dates, as "the last month" does from the 19th to the 19th.
- A month name with "this year" or "last year" is the whole calendar month. A bare month still goes to chrono, which already reads it as a span.

### A Span Is An Answer

Per D10, a span is a resolution of its own rather than a refusal. DateResolution (Model) becomes a union of three classes, ResolvedDate, CalendarSpan and UnresolvedDate, each with a readonly kind: day, span or unresolved. RelativeDateResolver.findSpanNamed already builds a CalendarSpan for a bare month or year; it now returns that span instead of wrapping its description in an UnresolvedDate.

DateToolService.resolve switches on kind, with no default:

- day: the date and its daily notes, below.
- span: a TextResult of CalendarSpan.describe, with ProgressLine.resolved(phrase, span.isoRange()), so the panel reads "Resolved the last month - 2026-10-19 to 2026-11-19". No path is recorded.
- unresolved: Refusal.of(reason), as today.

The step line reuses ProgressLine.resolved, whose detail is the phrase and whatever follows the dash, so ProgressLine (Engine) does not change. A span no longer reaches RepeatedRefusalCounter, so a model resolving two spans in a turn is not edging towards the stuck ending.

### What A Span Says

CalendarSpan.describe keeps its first sentence and replaces its second. It is now read as an answer, so it says what to do with the span rather than why the call failed:

```text
"the last month" names a span back to today, not a day, 2026-10-19 to 2026-11-19, weeks 43 to 47. Search it with one grep_notes call from 2026-10-19 to 2026-11-19, which covers every daily note in it, rather than asking the user which day they mean.
```

A month keeps its name, "a month, not a day: October 2025", and its weeks. A year keeps no weeks. Every span now names its grep.

### The Refusal For No Date

nothingParsed stops saying a length of time resolves to nothing:

```text
no date in "three weeks": name a day, as "three weeks ago" does, or a span back to today, as "the past three weeks" does. Where the user named no direction at all, ask which dates they mean rather than trying more wordings.
```

## What resolve_date Answers For A Day

DateToolService.resolve (Engine) takes TurnState, and stays synchronous, since the finder lists paths and reads no file. For a resolved day it passes turn.dailyNoteFormat to DailyNoteFinder.findNotesDated (Search, new) and appends one sentence to ResolvedDate.describe:

| The vault                         | Appended                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------- |
| No finder, or no format this turn | Nothing: the answer is today's                                                |
| No note dated that day            | No daily note is dated 2026-11-18.                                           |
| One note                          | Its daily note is 1 - Journal/Weekly/Week-47/11-18-Wed.md.                   |
| Several                           | Its daily notes are a.md, b.md. In path order, joined by commas.             |

Where any named note's year was assumed, a last sentence follows: "Its year was assumed, since the note's name carries none: say so to the user." The paths go into turn.pathsReturnedByVault, which is what choose_note and open_note check, and not into pathsFoundBySearch, which says the turn answered from a search. The step line is unchanged.

## The Schemas

TOOL_SCHEMAS (Engine), grep_notes. The description gains a middle sentence, and two properties follow paths_only:

```text
description: Find notes whose contents match a regular expression, with an excerpt around each match. To search the daily notes for a span of days, send from and to: one call covers every daily note dated in the span, wherever it is filed. Narrow it with path_pattern when you know roughly where to look, or with paths when a listing already showed you which notes matter.
from: The first day of the span, YYYY-MM-DD, as resolve_date gives it. Omit it to search every dated note up to to.
to: The last day of the span, YYYY-MM-DD, included. Omit it to search up to today.
```

resolve_date, description and phrase:

```text
description: Turn a date the user said in words into a calendar date or a span of dates. Call this before searching for any note whose date the user gave relatively. A day comes back with its daily notes by path; search a span with grep_notes from and to. Never work the date out yourself.
phrase: The date phrase in the user's own words, such as "last Friday", "3 days ago" or "the past two weeks". Send what they said, not a date you worked out from it. Surrounding words are fine. A length with no direction, such as "three weeks", resolves to nothing: "three weeks ago" is a day, and "the past three weeks" is the span back to today.
```

## The Search Section

SearchSection.rules (Model), per D6. Under Globbing, the bullets at search-section.ts:19-23 become:

```text
- Never work out a date yourself. When the user names a day or a span in words
  rather than as a date, send their words to resolve_date first.
- Search dated notes by date, not by path. A resolved day names its daily notes;
  offer or read those. A span is one grep_notes call with from and to as
  resolve_date gave them: it reaches every daily note in the span wherever it is
  filed, so send no path_pattern for the folders and no second grep per folder.
- Where grep_notes refuses from and to because the vault dates no notes, list
  the folder of the week resolve_date named and read the dates off the names.
```

The bullet at :40-43 drops its date and keeps the vault-format rule:

```text
- Never spell out a title you have not seen. Once a glob has returned notes,
  their names are the vault format: a later glob matches that format or it is
  wrong.
```

Under Grepping, :64 reads "greps the whole span it asks about in one call, with from and to." At :71-72, "glob for the notes it covers and read them with read_note" becomes "list the span's notes with a paths_only grep for . with from and to, and read them with read_note".

The release-3 fixture stays green: SearchSection.build answers nothing with search off, and SEARCH_TOOLS keeps grep_notes and resolve_date out of that tool list.
