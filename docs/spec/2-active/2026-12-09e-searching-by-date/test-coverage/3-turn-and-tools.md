---
created: 2026-12-09
updated: 2026-12-09
---

# Test Coverage: The Turn And The Tools

## TurnRunnerFactory (Engine)

### build, readDailyNoteFormat

```text
readDailyNoteFormat()
  [y] no reader -> null
  [y] search off -> null, no file read
  [y] otherwise -> reader.read(), once per turn
```

- edit-engine-dated-search.test.ts: five cases, including an edit to core-plugins.json reaching the next turn.

Gaps: none.

## SearchToolsService (Engine)

### grep, spanOf, reportOf

```text
grep(call, turn)
  [y] span refused -> Refusal, no read
  [y] span -> request with span, ofSpanGrep, step line names the span
  [y] no span -> ofGrep, as before
  [y] from alone -> runs to the clock's today
  [y] records the returned paths
```

- harness-tools-grep-span.test.ts: nine cases, the grep_notes schema case included. harness-tools-grep.test.ts passes unchanged.

Gaps: none.

## RelativeDateResolver, SpanPhraseReader And CalendarSpan (Model)

```text
resolve(phrase)
  [y] rolling month, any of four wordings -> span
  [y] N days or weeks, digits or a word -> span
  [y] month this year or last year -> span
  [y] bare month or year -> span, no longer a refusal
  [y] duration with no direction -> new refusal text
  [y] one day -> as before
CalendarSpan.describe: [y] rolling, [y] month, [y] year
CalendarSpan.isoRange: [y] through the step line
```

- relative-date-resolver.test.ts: a new describe fixed at 2026-11-19, and the five re-pinned cases the plan names.

Gaps: none.

## DateToolService (Engine)

### resolve, resolveDay

```text
resolve(call, turn)
  [y] day -> date, then its notes
  [y] span -> description, step not refused, no path recorded
  [y] unresolved -> Refusal
resolveDay
  [i] no finder -> date alone, through the existing cases with no format
  [y] no format -> date alone
  [y] none, one, several notes -> the matching sentence
  [y] assumed year -> the extra sentence
  [y] paths recorded as returned by the vault, not as found by search
```

- harness-tools-resolve-date.test.ts: nine new cases. engine-factory.test.ts shows the reader and finder wired.

Gaps: no finder is reached only by the service built with no arguments, whose test asserts the year.
