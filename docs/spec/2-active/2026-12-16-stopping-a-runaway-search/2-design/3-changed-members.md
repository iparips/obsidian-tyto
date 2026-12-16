---
created: 2026-12-16
updated: 2026-12-16
---

# Changed Members: Stopping A Search Pattern That Would Freeze Obsidian

The build starts from this branch's re2js build, so it also undoes it. NoteGrep and TagReader (Search) go back to origin/main's text before the check is added, and src/search/search-pattern.ts and its test are deleted. package.json and bun.lock go back to origin/main's, which drops re2js.

## New Interfaces

Both files sit in src/search/, beside tag-reader.ts: NoteGrep in grep/ and TagReader at the root both read them, so they span the package's sub-folders. The rule, in one sentence: the checker reads a pattern's repeats, and refuses it when a repeat follows a group or when more than one repeat is wide.

```typescript
// src/search/pattern-repeat.ts
// One quantifier in a search pattern, and the most characters it lets its atom repeat.
export class PatternRepeat {
  constructor(
    readonly followsGroup: boolean,
    readonly upperBound: number, // Infinity for *, + and {n,}
  ) {}

  isWide(): boolean {} // upperBound above WIDE_REPEAT_LIMIT, 20
}

// src/search/pattern-shape-checker.ts
export class PatternShapeChecker {
  // Null when the pattern may run: no repeated group, and at most one wide repeat.
  static findRefusalReason(pattern: string): string | null {}
  private static findRepeats(pattern: string): PatternRepeat[] {}
  private static getUpperBound(quantifier: string): number {}
}
```

PatternShapeChecker.findRefusalReason (Search, new) takes RequiredArgumentsChecker.findRefusalReason's (Engine) name and nullable return: two states, one carrying nothing. It is static, since it holds no state.

### How PatternShapeChecker Reads A Pattern

PatternShapeChecker.findRepeats splits the pattern into tokens with one global RegExp and String.matchAll (JavaScript). Leftmost alternatives win, in this order:

1. An escape, `\` and the character after it. `\*` is a literal star, and `\d` an atom.
2. A character class, `[` to its first unescaped `]`. A `*` inside one is a literal. As JavaScript reads it without the u flag, `[]` is an empty class, and `[^]` matches any character.
3. A group opening: `(`, `(?:`, `(?=`, `(?!`, the two lookbehind openings, or `(?<name>`. Its `?` is not a quantifier.
4. A group closing, `)`.
5. A quantifier: `*`, `+`, `?`, `{n}`, `{n,}` or `{n,m}`, with an optional lazy `?`. A `{` that does not open one of these is a literal, as JavaScript reads it without the u flag.
6. Any other single character.

Each quantifier token becomes a PatternRepeat. It follows a group when the token before it is `)`. Its upper bound is Infinity for `*`, `+` and `{n,}`, 1 for `?`, n for `{n}`, and m for `{n,m}`.

PatternShapeChecker.findRefusalReason runs after NoteGrep.compiled (Search) has accepted the pattern, so it reads only valid JavaScript syntax. TagReader.compiled (Search) calls it before compiling; the order there changes nothing, since the token RegExp cannot throw on any string.

### The Refusal Texts

Each names the pattern, the rule it broke, and what to send instead. A repeated group is checked first, so `(\w+\s?)+$`, which breaks both rules, names the group.

```text
(\w+\s?)+$ repeats a group (a group followed by *, +, ? or {...}), which can freeze the search. Drop the repeat after the group, or search for the plain words.
```

```text
.*\s.*dentist has more than one wide repeat (*, +, {n,} or a count above 20), which can freeze the search. Keep one, or search for the plain words.
```

Neither text writes a lookbehind's syntax: the obsidianmd/regex-lookbehind lint rule reads `(?<=` in any string literal as a lookbehind. The token RegExp matches the lookbehind openings as `<[=!]` after `(?`, which the rule does not read as one.

## NoteGrep (Search)

src/search/grep/note-grep.ts, from origin/main's text. No constructor change, so no construction site moves.

```typescript
class NoteGrep {
  async find(request: GrepRequest, order: ResultOrder): Promise<Attempt<GrepHits>> {}
  // after NoteGrep.invalid's line: const refusal = PatternShapeChecker.findRefusalReason(request.pattern)
  // and: if (refusal !== null) return Outcomes.failure('apply', refusal)
}
```

The failure takes the step `apply`, as NoteGrep.invalid (Search) does, so SearchToolsService.grep (Engine) turns it into a Refusal unchanged.

## TagReader (Search)

src/search/tag-reader.ts, from origin/main's text. No constructor change.

```typescript
class TagReader {
  private static compiled(pattern: string): RegExp | null {}
  // first line: if (PatternShapeChecker.findRefusalReason(pattern) !== null) return null
}
```

TagReader.findTagsMatching (Search) then lists no tags, as for an invalid pattern. The comment above TagReader.compiled becomes: "The grep has already refused a pattern that will not compile or that the shape check refuses, so null only guards the call."

## What The Model Is Told

The pattern's description in src/engine/tools/schemas/search-tool-schemas.ts becomes origin/main's two sentences plus one:

```text
A JavaScript regular expression, matched case-insensitively across the whole note. Plain text works: most searches need no special characters. Search refuses a pattern that repeats a group, such as (ab)+ or (ab){2}, or that has more than one wide repeat (*, +, {n,} or a count above 20), such as .*a.*b.
```

grep_notes's own description does not change. The refusal text says what to send instead, so the model meets that after the fact.
