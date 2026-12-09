---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: The Turn's Format And resolve_date

## TurnRunnerFactory

### build

In src/engine/tests/edit-engine-dated-search.test.ts, a new file, driving a turn through anEngine with a scripted provider. TurnRepository has no accessor, so the turn's format shows in what a span grep does. FakeAdapter.reads counts the settings reads.

```text
format = searchEnabled and reader ? await reader.read() : null
TurnRepository(..., format)
```

```text
search on and daily notes on
  gives the turn the vault's format
  reads the settings once per turn, so an edit reaches the next turn
search off
  reads no settings file and gives the turn no format
no reader
  gives the turn no format
```

## HarnessToolsService

### execute

In harness-tools-resolve-date.test.ts: the resolve_date branch passes the turn, so a resolved day records its paths on the turn execute was given.

## EngineFactory

### build

In src/wiring/tests/engine-factory.test.ts: with the vault's settings written, a turn's resolve_date names the day's note, which shows the reader reached TurnRunnerFactory and the finder reached DateToolService.

## RelativeDateResolver

### resolve

In src/model/tests/relative-date-resolver.test.ts, which reaches SpanPhraseReader.findSpan and CalendarSpan.ofRolling through it. A new describe, fixed at Thursday 2026-11-19 rather than the file's Friday 2026-09-11.

```text
span = SpanPhraseReader.findSpan(phrase, now)
if span: return span
then chrono, as today
```

```text
when a phrase names a month back to today
  names 2026-10-19 to 2026-11-19 for "the last month", "last month", "the past month" and "in the last month"
when a phrase names N days or weeks back to today
  names 2026-10-20 to 2026-11-19 for "the past 30 days" and "last 30 days"
  names 2026-11-05 to 2026-11-19 for "the last 2 weeks" and "the past two weeks"
  reads a number word up to twelve
when a phrase names a month of this year or last year
  names 2026-10-01 to 2026-10-31 for "October this year"
  names 2025-10-01 to 2025-10-31 for "October last year" and "October of last year"
  matches whatever the case, as a transcript capitalises
every span
  resolves as a span, not as a refusal
  names the grep_notes call that covers it, with its from and to
  gives its range as 2026-10-19 to 2026-11-19 for the step line
when the phrase is a duration with no direction
  refuses without saying a length resolves to nothing, and names "the past three weeks"
when the phrase is a bare month or a year
  resolves as that calendar span, as chrono reads it, rather than refusing
when the phrase names one day
  resolves "yesterday" to 2026-11-18, as today
```

## DateToolService

### resolve

In src/engine/tests/harness-tools-resolve-date.test.ts. toolsOf gains a DailyNoteFinder over the vault, and the turn is aTurnState holding DailyNoteFormat("[Week-]WW/MM-DD-ddd").

```text
resolution = resolver.resolve(phrase); failed -> Refusal, as today
notes = finder and turn.dailyNoteFormat ? finder.findNotesDated(iso, format, now) : null
turn.pathsReturnedByVault.recordPaths(notes paths)
text = describe() + sentence for null / [] / one / several + assumed-year sentence
```

```text
when "yesterday" resolves on 2026-11-19 and its note is in the journal
  names 1 - Journal/Weekly/Week-47/11-18-Wed.md after the date
  records the path as returned by the vault, so choose_note may offer it
  leaves the path out of the turn's search results
  keeps the step line as the phrase and the date
when the day has notes in two folders
  names both, in path order
when no note is dated that day
  says no daily note is dated that day
when the format names neither year nor weekday
  says the year was assumed
when the turn holds no format
  answers exactly as today, naming no note
when the phrase names a span
  answers with the span's description
  records a step that is not refused, naming the phrase and the range
  records no path
```
