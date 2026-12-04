---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Fakes

The fakes, in build order; the case types follow in [5-design-interfaces-case.md](5-design-interfaces-case.md). The date seam's signatures are in [5-design-date-seam.md](5-design-date-seam.md); the run, checks and report follow in [5-design-interfaces-runner.md](5-design-interfaces-runner.md) and [5-design-interfaces-checks.md](5-design-interfaces-checks.md).

## The Fakes

src/testUtils/metadata/inline-tag-scanner.ts, the inline half of the parse:

```typescript
export class InlineTagScanner {
  // The body after the frontmatter, so a hash in YAML is never read as inline.
  static scan(body: string): string[]
}
```

src/testUtils/metadata/note-metadata-parser.ts, what the metadata cache holds for a note's text:

```typescript
export class NoteMetadataParser {
  static parse(content: string): CachedMetadata
}
```

`src/testUtils/__mocks__/obsidian.ts`, existing file. FrontMatterCache widens to `Record<string, unknown>`, getAllTags keeps its signature and reads through this export, which the real module also has:

```typescript
export function parseFrontMatterTags(
  frontmatter: FrontMatterCache | null | undefined,
): string[] | null
```

src/testUtils/fake-vault.ts, existing class. Constructor gains a clock; one method added:

```typescript
constructor(private nowFn: () => number = () => Date.now())
// Opens read the file, saves write it, and a vault write reloads a clean editor.
backing(workspace: FakeWorkspace): this
```

src/testUtils/fake-workspace.ts, existing class; two methods added, called only by FakeVault.backing:

```typescript
linkFiles(readFn: (path: string) => string, saveFn: (path: string, content: string) => void): this
reloadIfClean(path: string, content: string): void
```

src/testUtils/fake-command-registry.ts, existing class; one method added:

```typescript
withCommandEffect(id: string, name: string, effectFn: () => void): this
```
