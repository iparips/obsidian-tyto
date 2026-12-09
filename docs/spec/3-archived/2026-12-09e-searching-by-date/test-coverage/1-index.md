---
created: 2026-12-09
updated: 2026-12-09
---

# Test Coverage: Searching By Date

Every case the design planned has a test; four small gaps remain, none on a branch that decides a date or a span.

Markers: [y] covered directly, [n] not covered, [i] indirect or incidental.

- [2-dating-and-span.md](2-dating-and-span.md) - search/daily-notes and the grep's span
- [3-turn-and-tools.md](3-turn-and-tools.md) - the turn's format, grep_notes, resolve_date and the resolver

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Factory["TurnRunnerFactory [Engine]<br/>readDailyNoteFormat"]
    Repo["TurnRepository [Engine]<br/>dailyNoteFormat"]
    Reader["DailyNoteFormatReader [Search, new]<br/>read"]
    SearchTools["SearchToolsService [Engine]<br/>grep, spanOf, reportOf"]
    DateTools["DateToolService [Engine]<br/>resolve, resolveDay"]
    Span["DailyNoteSpan [Search, new]<br/>of, findDatedIn, describe"]
    Request["GrepRequest [Search]<br/>selectAdmitted, narrows, scopeDescription, searchesASpan"]
    Grep["NoteGrep [Search]<br/>capOf, searched"]
    Report["SearchReport [Search]<br/>ofSpanGrep"]
    Finder["DailyNoteFinder [Search, new]<br/>findNotesDated"]
    Format["DailyNoteFormat [Search, new]<br/>dateOf"]
    YearRule["NoteYearRule [Search, new]<br/>findCandidates"]
    Resolver["RelativeDateResolver [Model]<br/>resolve"]
    Phrases["SpanPhraseReader [Model, new]<br/>findSpan"]
    Calendar["CalendarSpan [Model]<br/>ofRolling, describe, isoRange"]

    Factory --> Reader
    Factory --> Repo
    Reader --> Format
    SearchTools --> Span
    SearchTools --> Grep
    SearchTools --> Report
    Grep --> Request
    Request --> Span
    Span --> Format
    Format --> YearRule
    DateTools --> Resolver
    DateTools --> Finder
    Finder --> Format
    Resolver --> Phrases
    Phrases --> Calendar
```

Arrows: uses-relationship (client to supplier).

## Gaps

- NoteYearRule.findCandidates (Search): the order of years past the first two is reached only through the dates the tests expect.
- DailyNoteFormatReader.read (Search): core-plugins.json that is not JSON shares the null path with a missing file, and has no test.
- SearchReport.ofSpanGrep (Search): the singular "1 daily note" line is tested only through SearchToolsService.
- DateToolService.resolveDay (Engine): no finder is reached only by the service built with no arguments.
