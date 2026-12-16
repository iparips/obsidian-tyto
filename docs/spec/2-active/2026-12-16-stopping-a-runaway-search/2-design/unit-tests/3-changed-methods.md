---
created: 2026-12-16
updated: 2026-12-16
---

# Unit Tests: Changed Methods

## NoteExcerpt (Search)

### countMatchesOutside

Tests in src/search/grep/tests/note-excerpt.test.ts: today's cases, built from MatchSpan values rather than RegExpMatchArray. The logic is today's, reading span.index and span.length.

## NoteGrep (Search)

### find

Tests in src/search/grep/tests/note-grep.test.ts: today's cases run unchanged on aPatternScanner.

```text
invalid pattern -> refuse as today
admitted none -> empty hits as today
contents = read every admitted note
scanned = scanner.scan(pattern, contents); failed -> relay its failure
hits = each note whose spans are not empty, built as today from its content and spans
```

```text
a pattern that stalls on one note, on aThreadScanner(100)
  refuses with the scan's message, naming the pattern
an invalid pattern, on a scanner over ScriptedWorker
  refuses as today, creating no worker
```

## TagReader (Search)

### findTagsMatching

Tests in src/search/tests/tag-reader.test.ts: today's cases, awaited and read through the Success.

```text
invalid pattern -> success(empty listing), as today
texts = each tag row's bare name, then its #name
scanned = scanner.scan(pattern, texts); failed -> relay its failure
matching = rows where either of its two texts has spans
```

```text
a tag matched only with its # prefixed
  is kept, as today
(a+)+b against a tag of thirty a's, on aThreadScanner(100)
  refuses with the scan's message
```

## SearchToolsService (Engine)

### grep

Tests in src/engine/tools/tests/harness-tools-grep.test.ts, the harness taking a scanner part.

```text
outcome = noteGrep.find; failed -> Refusal.of its message
tags = await tagReader.findTagsMatching; failed -> Refusal.of its message
recordFoundPaths, then report as today
```

```text
the grep's scan fails, on aScannerFailingFrom(1)
  refuses the call with the scan's message
the grep succeeds and the tag scan fails, on aScannerFailingFrom(2), with a note tagged #roofing
  refuses the call with the scan's message
  records none of the grep's paths as found, so an open of one is refused
```

## HarnessToolsFactory (Wiring)

### buildSearchTools

No new test. It builds one PatternScanner over BlobWorker.create for both readers, and no scan runs while it does. The existing wiring tests keep it covered, and the hand-run acceptance checks exercise BlobWorker in Obsidian.
