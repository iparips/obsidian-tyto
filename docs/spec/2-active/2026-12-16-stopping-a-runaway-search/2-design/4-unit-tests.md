---
created: 2026-12-16
updated: 2026-12-16
---

# Unit Tests: Stopping A Search Pattern That Would Freeze Obsidian

Every existing grep and tag test runs unchanged: they are the check that ordinary patterns behave as today. No test double is new.

## How A Timing Test Fails

A timing test measures with performance.now (DOM) around the call and asserts under 1,000 ms. A RegExp (JavaScript) match is synchronous, so vitest's 10-second testTimeout cannot interrupt it: a regression fails on the assertion once the match returns. Each input is sized so RegExp takes seconds, not hours. The builder writes each timing test first and runs it red against today's RegExp code, adjusting the size until it fails within about 30 seconds.

## SearchPattern (Search, new)

### compile

Tests in src/search/tests/search-pattern.test.ts.

```text
native = new RegExp(pattern, 'i'); SyntaxError -> failure: "<pattern> is not a valid regular expression"
compiled = RE2JS.compile(RE2JS.translateRegExp(native)); RE2JSSyntaxException -> failure: the unsupported text
success(compiled)
```

```text
a plain word
  matches it whatever its case
a pattern with \s
  matches a no-break space, as JavaScript's \s does
a pattern with .
  does not match across \r, as JavaScript's . does not
roofing(, not JavaScript syntax
  fails with today's text naming the pattern
(dent)ist\1, a backreference
  fails with the unsupported text, naming the pattern and \1
dent(?=ist), a lookahead
  fails with the unsupported text, naming the pattern
(?<w>dent)\k<w>, a named backreference
  fails with the unsupported text, naming the pattern
a{1001}, a repeat count over RE2's limit
  fails with the unsupported text, naming the pattern
```

No case for an error other than RE2JSSyntaxException: nothing a pattern can hold makes either call throw one, and it propagates uncaught.

## NoteGrep (Search)

### find

Tests in src/search/grep/tests/note-grep.test.ts, beside today's cases.

```text
compiled = SearchPattern.compile(pattern); failed -> Outcomes.failure(its step, its message)
admitted none -> empty hits as today
each admitted note: matches = compiled.matchAll(content); none -> no hit
hit, excerpt and tally built from matches as today
```

```text
a note holding one 3,000-character line with no "dentist"
  .*\s.*\s.*dentist finishes in under a second, with no hits
a note holding "word word word word word word word word word word !"
  (\w+\s?)+$ finishes in under a second
a note where an emoji comes before the match
  cuts the excerpt around the match, so offsets still count UTF-16 units
(dent)ist\1
  refuses with the unsupported text rather than failing the turn
```

### searched and scan

No tests of their own. Each only changes its expression parameter's type, and every NoteGrep.find case runs through both.

## TagReader (Search)

### findTagsMatching

Tests in src/search/tests/tag-reader.test.ts, beside today's cases.

```text
compiled = SearchPattern.compile(pattern); failed -> empty listing, as today
matching = sorted rows whose bare name or #name compiled.test accepts
```

```text
a tag of a's, sized red-first, and the pattern (a+)+b
  finishes in under a second, matching no tag
a tag named dentist, and the pattern (dent)ist\1
  lists no tags, as for an invalid pattern
```

### isTagMatchedBy

No tests of its own. It only changes its expression parameter's type, and every TagReader.findTagsMatching case runs through it.

## SearchToolsService (Engine)

### grep

Unchanged. One test in src/engine/tools/tests/harness-tools-grep.test.ts confirms the new refusal reaches the model:

```text
grep_notes called with (dent)ist\1
  returns a refusal carrying the unsupported text
```

## The Pattern's Description

No test: the schema is a constant, and no test pins today's text. The acceptance check on the model's recovery judges it.
