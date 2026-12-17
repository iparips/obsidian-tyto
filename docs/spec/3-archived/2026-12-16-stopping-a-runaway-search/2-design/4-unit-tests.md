---
created: 2026-12-16
updated: 2026-12-16
---

# Unit Tests: Stopping A Search Pattern That Would Freeze Obsidian

Every existing grep and tag test runs unchanged: they are the check that ordinary patterns behave as today. No test double is new. The re2js build's tests come out with it: src/search/tests/search-pattern.test.ts, and the cases it added to the three files below.

## How A Timing Test Fails

A timing test measures with performance.now (DOM) around the call and asserts under 1,000 ms. A RegExp (JavaScript) match is synchronous, so vitest's 10-second testTimeout cannot interrupt it: a regression fails on the assertion once the match returns. Each input is sized so RegExp takes seconds, not hours: the re2js build measured 6 to 10 seconds on Node for a 1,200-character line under `.*\s.*\s.*dentist`, eight words and a "!" under `(\w+\s?)+$`, and a tag of 26 a's under `(a+)+b`. The builder runs each timing test red against origin/main's code first.

## PatternRepeat (Search, new)

### buildFromQuantifier

Tests in src/search/tests/pattern-repeat.test.ts. PatternRepeat.buildFromQuantifier is the one place a quantifier becomes a count, so it takes its own file rather than reaching every count through a refusal.

```text
* or + or {n,} -> CHOICE_LIMIT
? -> 2
{n} -> 1
{n,m} -> m - n + 1
a lazy ? after any of these changes nothing
```

```text
counts * and + as the limit
counts an open count {2,} as the limit
counts ? as two
counts a fixed count {4} as one
counts a range {0,20} as 21, and {3,5} as 3
counts a lazy *? as the limit, and a lazy {0,20}? as 21
```

## PatternShapeChecker (Search, new)

### findRefusalReason

Tests in src/search/tests/pattern-shape-checker.test.ts. PatternShapeChecker.findRepeats is private, so these cases reach every token alternative through it. The lookbehind case sits in a test file, which the lint rule does not flag.

```text
repeats = findRepeats(pattern): one PatternRepeat per quantifier token, following a group when the token before is )
any repeat follows a group -> the repeated-group text
product of choices over CHOICE_LIMIT -> the choices text
otherwise null
```

```text
allowed, returning null
  a plain word
  meeting.*john, one unbounded repeat at the cap
  .{0,20}dentist
  .{0,20}\d{1,2}dentist, a product of 42
  \d{4}-\d{2}-\d{2}, fixed counts
  a{21}b{21}, fixed counts above 20
  (?=.*a)b
  a[.*+]b, quantifier characters inside a class
  []a*, an empty class then one star
  \.\*, escaped quantifier characters
  (?:Jon|John) smith, a group with no repeat after it
  (?<name>Jon) smith, a named group with no repeat after it
  (?<=x).*a, a lookbehind opening, whose ? would otherwise count 2
  (?i:jon) smith.*, an inline modifier group, whose ? would otherwise count 2
  x{,5}*, a brace that opens no count, then one star
refused as a repeated group
  (\w+\s?)+$, naming it with the whole repeated-group text
  (\w+\s?){1000}$
  (?:ab){2}
  (Jon)?
  (?=a)*, a quantified lookahead
  (?<name>a)+, a quantified named group
refused as choices multiplying past 50
  .*\s.*dentist, naming it with the whole choices text and its product, 2500
  .*.*.*z
  .*\s.*\s.*dentist
  .{0,100}.{0,100}z
  .{0,20}.{0,20}z, a product of 441
  .{0,100}dentist, one range of 101
  x{2,}y+, an open count and a plus
  .*?a.*?, lazy repeats
  colou?r.*, a ? beside a *
  (?=.*a).*b, a repeat inside a lookahead counting with one outside
  a.*|b.*, repeats in separate alternation branches
```

## NoteGrep (Search)

### find

Tests in src/search/grep/tests/note-grep.test.ts, beside today's cases.

```text
expression = NoteGrep.compiled(pattern); null -> NoteGrep.invalid, as today
refusal = PatternShapeChecker.findRefusalReason(pattern); not null -> Outcomes.failure('apply', refusal)
otherwise as today
```

```text
a note holding one 1,200-character line, "one two " repeated, with no "dentist"
  refuses .*\s.*\s.*dentist with its reason, in under a second
a note holding "word " eight times, then "!"
  refuses (\w+\s?)+$ with its reason, in under a second
a note mentioning "dentist"
  finds it with .{0,20}dentist, one range under the cap
an invalid pattern that also repeats a group, (a)+(
  refuses it with the invalid-pattern text
```

## TagReader (Search)

### findTagsMatching

Tests in src/search/tests/tag-reader.test.ts, beside today's cases. TagReader.compiled is private, and these reach its new line.

```text
refused shape or invalid pattern -> empty listing
otherwise as today
```

```text
a tag of 26 a's, and the pattern (a+)+b
  finishes in under a second, listing no tag
a tag named ab, and the pattern (a)+b, which RegExp would match
  lists no tags
```

## SearchToolsService (Engine)

### grep

Unchanged. One test in src/engine/tools/tests/harness-tools-grep.test.ts confirms the refusal reaches the model:

```text
grep_notes called with .*.*.*z
  returns a refusal carrying the choices text
```

## The Pattern's Description

No test: the schema is a constant, and no test pins its text. The eval run judges it.
