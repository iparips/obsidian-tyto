---
created: 2026-12-16
updated: 2026-12-16
---

# Changed Members: Stopping A Search Pattern That Would Freeze Obsidian

The existing classes the change reaches, and every site that constructs one. The new types are in [3-interfaces.md](3-interfaces.md).

## Changed Members

```typescript
// src/search/grep/note-excerpt.ts
class NoteExcerpt {
  static countMatchesOutside(content: string, matches: readonly MatchSpan[]): number {} // takes MatchSpan
}

// src/search/grep/note-grep.ts
class NoteGrep {
  constructor(private vault: Vault, private scanner: PatternScanner) {} // gains scanner
  async find(request: GrepRequest, order: ResultOrder): Promise<Attempt<GrepHits>> {} // relays a failed scan
}

// src/search/tag-reader.ts
class TagReader {
  constructor(private vault: Vault, private metadataCache: MetadataCache, private scanner: PatternScanner) {} // gains scanner
  findTagsMatching(pattern: string): Promise<Attempt<TagListing>> {} // was TagListing
}
```

Both keep their compile check, so an invalid pattern is handled as today before any worker starts. NoteGrep reads every admitted note first, then scans their texts in one call. TagReader sends each tag twice, bare then with its #, and keeps a row where either text matched.

SearchToolsService.grep (Engine) awaits TagReader.findTagsMatching (Search) before SearchToolsService.recordFoundPaths, and returns Refusal.of (Engine) its message where it failed.

## Construction Sites

- src/wiring/harness-tools-factory.ts:65-66, HarnessToolsFactory.buildSearchTools (Wiring): one PatternScanner over BlobWorker.create (Search, new), passed to both
- src/testUtils/search/note-grep-fixtures.ts:25 and src/testUtils/engine/harness-builder.ts:78-79: aPatternScanner(), the harness taking an optional scanner part
- src/engine/tools/tests/search-tools-list-tags.test.ts:28-29, src/search/tests/tag-reader-parsed.test.ts:10, src/search/tests/tag-reader.test.ts:18 and :159: aPatternScanner()

## What The Model Is Told

The refusal, built by PatternScan (Search, new), with the limit in seconds from its noteLimitMs:

```text
<pattern> was stopped: it ran for over 1 second on one note or tag name without finishing, so nothing was searched. A regular expression stalls like this when it can match the same text in very many ways, as a repeated group holding its own repeat, such as (\w+\s?)+, or several .* in one pattern do. Search for the plain words instead, such as dentist, or for alternatives, such as Jon|John.
```

Where the worker raises an error instead, the refusal reads:

```text
<pattern> could not be searched: the search worker failed on this device. Find the note another way, such as by listing its folder with glob_notes.
```

grep_notes's pattern description, in src/engine/tools/schemas/search-tool-schemas.ts, becomes:

```text
A JavaScript regular expression, matched case-insensitively across the whole note. Plain text works: most searches need no special characters. A pattern still running after 1 second on one note is stopped and the call refused. Patterns that can match the same text in many ways run that long: a repeated group holding its own repeat, such as (\w+\s?)+ or (a+)+, and several .* in one pattern, such as .*\s.*\s.*dentist. Search for the distinctive word alone instead, such as dentist, and for alternatives, such as Jon|John.
```
