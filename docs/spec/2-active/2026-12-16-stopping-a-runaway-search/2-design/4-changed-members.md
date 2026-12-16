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

SearchToolsService.grep awaits TagReader.findTagsMatching before SearchToolsService.recordFoundPaths, and returns Refusal.of its message where it failed.

## Construction Sites

- src/wiring/harness-tools-factory.ts:65-66, HarnessToolsFactory.buildSearchTools: one `new PatternScanner(BlobWorker.create)`, passed to both
- src/testUtils/search/note-grep-fixtures.ts:25 and src/testUtils/engine/harness-builder.ts:78-79: aPatternScanner(), the harness taking an optional scanner part
- src/engine/tools/tests/search-tools-list-tags.test.ts:28-29, src/search/tests/tag-reader-parsed.test.ts:10, src/search/tests/tag-reader.test.ts:18 and :159: aPatternScanner()
