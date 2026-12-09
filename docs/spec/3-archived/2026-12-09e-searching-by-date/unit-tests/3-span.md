---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: The Span

## GrepRequest

### selectAdmitted, narrows, scopeDescription

In src/search/tests/grep-request.test.ts, a new describe beside the narrowings, which keep their admits tests unchanged.

```text
selectAdmitted = paths where admits, then span.findDatedIn over them; yearAssumed if any date's was
narrows = pattern or list or span
scopeDescription = span.describe(), then " under <pattern>" or " among N named notes"
```

```text
when a span narrows it
  admits only the notes dated in the span, leaving out one outside it and one undated
  narrows
  describes its scope as 2026-10-19 to 2026-11-19
when a span and a path pattern are both given
  refuses a note in the span that the pattern misses
  refuses a note the pattern matches outside the span
  describes its scope as the span under the pattern
when only to is given
  describes its scope as any day up to 2026-11-19, which reads whole in "searched the N daily notes dated <scope>"
without a span
  admits what the narrowings admit, with no year assumed
with a yearless format
  says a year was assumed when an admitted note had one
```

### searchesASpan

```text
searches a span only when one was given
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
from alone, later than today
  refuses, naming today rather than a to
the vault dates no notes
  refuses, saying the Daily notes core plugin is off
from alone
  runs to today
to alone
  has no first day
```

### findDatedIn

```text
dates = paths.map(format.dateOf(path, today))
keep date != null and (from == null or date.iso >= from) and date.iso <= to
```

```text
keeps a note dated on from, and one dated on to, since both days are included
leaves out a note dated the day before from, and the day after to
leaves out an undated note, such as Plan.md
keeps every dated note up to to when from is null
carries whether each kept note had its year assumed, in a list mixing both
```

### describe

```text
from null ? "any day up to <to>" : "<from> to <to>"
```

```text
names both days of a span with from and to
names only the last day of a span with to alone
```
