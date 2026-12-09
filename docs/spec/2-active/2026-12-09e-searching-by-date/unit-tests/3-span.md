---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: The Span

## GrepRequest

### admits, narrows, scopeDescription

In src/search/tests/grep-request.test.ts, a new describe beside the narrowings.

```text
admits = pattern admits and list admits and (span == null or span.admits(path))
narrows = pattern or list or span
scopeDescription = span.describe(), then " under <pattern>" or " among N named notes"
```

```text
when a span narrows it
  admits a note dated in the span
  refuses a note dated outside it
  refuses an undated note
  narrows
  describes its scope as 2026-10-19 to 2026-11-19
when a span and a path pattern are both given
  refuses a note in the span that the pattern misses
  refuses a note the pattern matches outside the span
  describes its scope as the span under the pattern
when only to is given
  describes its scope as any day up to 2026-11-19, which reads whole in "searched the N daily notes dated <scope>"
```

### searchesASpan, isYearAssumedFor

```text
searchesASpan = span != null
isYearAssumedFor(paths) = span != null and span.isYearAssumedForAny(paths)
```

```text
searches a span only when one was given
says no year was assumed when there is no span
passes the span's answer through when there is one
```

## DailyNoteSpan

### of

In src/search/daily-notes/tests/daily-note-span.test.ts.

```text
neither sent: success(null), format not consulted
any value not ^YYYY-MM-DD$ or not a real date: failure naming the value and the format
from > to: failure naming both
format null: failure saying the vault dates no notes
from only: to = today; to only: from = null
```

```text
neither from nor to sent
  answers no span, even where the vault dates no notes
from or to malformed
  refuses "last month", naming YYYY-MM-DD and resolve_date
  refuses 2026-02-30 as not a real date
  refuses 2026-1-5, which is not zero-padded
from later than to
  refuses, naming both dates
the vault dates no notes
  refuses, saying the Daily notes core plugin is off
from alone
  runs to today
to alone
  has no first day
```

### admits

```text
date = format.dateOf(path, today)
return date != null and (from == null or date.iso >= from) and date.iso <= to
```

```text
admits a note dated on from, and one dated on to, since both days are included
admits a note in the middle of the span
refuses a note dated the day before from, and the day after to
refuses an undated note, such as Plan.md
admits every dated note up to to when from is null
```

### isYearAssumedForAny

```text
true when any admitted path's NoteDate has yearAssumed
false for a format with a weekday
```

### describe

```text
from null ? "any day up to <to>" : "<from> to <to>"
```

```text
names both days of a span with from and to
names only the last day of a span with to alone
```
