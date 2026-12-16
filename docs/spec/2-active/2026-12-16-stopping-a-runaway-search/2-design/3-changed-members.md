---
created: 2026-12-16
updated: 2026-12-16
---

# Changed Members: Stopping A Search Pattern That Would Freeze Obsidian

## The Dependency

package.json gains `"re2js": "2.11.0"` under dependencies, pinned exactly as chrono-node is, and bun.lock gains its entry through `bun add re2js@2.11.0`. It is MIT licensed, has no dependencies of its own, and bundles into main.js like minimatch. It is pure JavaScript, with no WebAssembly and no worker, so mobile runs it as desktop does.

## New Interfaces

src/search/search-pattern.ts, beside tag-reader.ts, since both NoteGrep and TagReader (Search) read it.

```typescript
import { RE2JS } from 're2js'
import { Attempt } from '../shared/models/outcome'

// The model's pattern compiled by RE2, which matches in time linear in the text,
// so no pattern can hold Obsidian's UI thread.
export class SearchPattern {
  // Case-insensitive, with JavaScript's syntax and its meaning of . and \s.
  // A failure carries the refusal text the model reads.
  static compile(pattern: string): Attempt<RE2JS> {}
}
```

How SearchPattern.compile (Search, new) compiles:

1. `new RegExp(pattern, 'i')`. A SyntaxError (JavaScript) fails with today's text: `roofing( is not a valid regular expression`.
2. `RE2JS.compile(RE2JS.translateRegExp(native))`, both (re2js). Translating the RegExp object, not the string, keeps `.` from crossing `\r` and `\s` matching a no-break space, as JavaScript reads them, and carries the `i` flag as a `(?i)` prefix.
3. An RE2JSSyntaxException (re2js) from either call fails with the unsupported text below. It is the only exception either call throws for a pattern. Any other error is a bug, and propagates uncaught.

Both failures take the step `apply`, as NoteGrep.invalid (Search) does today.

### The Unsupported Text

The pattern, the exception's message in parentheses, then a fixed sentence naming every shape RE2 refuses. re2js's message names the construct but not its kind, so the fixed sentence is what tells the model "backreference". For `(dent)ist\1`:

```text
(dent)ist\1 is a pattern search cannot run (error parsing regexp: invalid escape sequence: `\1`). Search refuses backreferences such as \1, lookaheads such as (?=x), lookbehinds, and repeat counts above 1000, including nested ones that multiply past it. Rewrite the pattern without them.
```

A repeat count over 1000 includes nested repeats whose counts multiply past 1000, such as (x{50}){50}.

Neither text writes a lookbehind's syntax: the obsidianmd/regex-lookbehind lint rule reads `(?<=` in any string literal as a lookbehind. `\e` is not refused: RE2JS.translateRegExp (re2js) turns it into a plain `e`, as JavaScript reads it.

## NoteGrep (Search)

src/search/grep/note-grep.ts. No constructor change, so no construction site moves.

```typescript
class NoteGrep {
  async find(request: GrepRequest, order: ResultOrder): Promise<Attempt<GrepHits>> {} // compiles through SearchPattern.compile; relays its failure with Outcomes.failure(step, message)
  private async searched(
    files: readonly TFile[],
    expression: RE2JS,
    request: GrepRequest,
    order: ResultOrder,
    selection: AdmittedPaths,
  ): Promise<GrepHits> {} // expression: RegExp becomes RE2JS
  private async scan(
    file: TFile,
    expression: RE2JS,
    request: GrepRequest,
    date: NoteDate | null,
  ): Promise<DatedHit | null> {} // expression.matchAll(content) in place of content.matchAll(expression)
}
```

- NoteGrep.compiled and NoteGrep.invalid (Search) go: SearchPattern.compile owns both. The comment above NoteGrep.compiled moves to SearchPattern.compile, less "and global": RE2JS.matchAll (re2js) finds every match without a g flag.
- RE2JS.matchAll yields RegExpMatchArray values with index and the matched text, so NoteGrep.excerpt and NoteExcerpt.countMatchesOutside (Search) take them unchanged.

## TagReader (Search)

src/search/tag-reader.ts. No constructor change.

```typescript
class TagReader {
  findTagsMatching(pattern: string): TagListing {} // compiles through SearchPattern.compile; a failure lists no tags, as a null does today
  private static isTagMatchedBy(expression: RE2JS, tag: string): boolean {} // expression: RegExp becomes RE2JS
}
```

- TagReader.compiled (Search) goes. Its comment's claim, that the grep has already refused a pattern that will not compile, still holds, and moves to the failure branch in TagReader.findTagsMatching.
- The comment above TagReader.findTagsMatching keeps its first line. Its second, about compiling without g so RegExp.test (JavaScript) carries no lastIndex, goes: RE2JS.test (re2js) holds no state between calls.

## What The Model Is Told

The pattern's description in src/engine/tools/schemas/search-tool-schemas.ts:33 becomes:

```text
A JavaScript regular expression, matched case-insensitively across the whole note. Plain text works: most searches need no special characters. Supported: alternation such as Jon|John, character classes, quantifiers, groups, anchors and \b, and nested quantifiers run quickly. Refused: backreferences such as \1, lookaheads such as (?=x) and (?!x), lookbehinds, and repeat counts above 1000, including nested ones that multiply past it. A refused pattern returns its reason, so rewrite it without the refused part.
```

grep_notes's own description does not change. The refusal text states the same rule after the fact, so the model meets it either way.
