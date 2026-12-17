---
created: 2026-12-16
updated: 2026-12-16
---

# Changed Members: Stopping A Search Pattern That Would Freeze Obsidian

The build starts from this branch's re2js build, so it also undoes it. NoteGrep and TagReader (Search) go back to origin/main's text before the check is added. src/search/search-pattern.ts and its test are deleted, and package.json and bun.lock go back to origin/main's, which drops re2js.

## New Interfaces

Both files sit in src/search/, beside tag-reader.ts: NoteGrep in grep/ and TagReader at the root both read them. The rule, in one sentence: the checker reads a pattern's repeats, and refuses it when a repeat follows a group or when the repeats' choices multiply past 50.

```typescript
// src/search/pattern-repeat.ts
// The cap on a pattern's product of choices, and what an unbounded repeat counts as.
export const CHOICE_LIMIT = 50

// One quantifier in a search pattern, and how many lengths it lets its atom take.
export class PatternRepeat {
  constructor(
    readonly followsGroup: boolean,
    readonly choices: number,
  ) {}

  // * and + and {n,} give CHOICE_LIMIT, ? gives 2, {n} gives 1, {n,m} gives m - n + 1
  static buildFromQuantifier(quantifier: string, followsGroup: boolean): PatternRepeat {}
}

// src/search/pattern-shape-checker.ts
export class PatternShapeChecker {
  // Null when the pattern may run: no repeated group, and a product of choices of at most CHOICE_LIMIT.
  static findRefusalReason(pattern: string): string | null {}
  private static findRepeats(pattern: string): PatternRepeat[] {}
}
```

PatternShapeChecker.findRefusalReason (Search, new) takes RequiredArgumentsChecker.findRefusalReason's (Engine) name and nullable return. It is static, since it holds no state. CHOICE_LIMIT (Search, new) lives in pattern-repeat.ts, since PatternRepeat.buildFromQuantifier (Search, new) counts an unbounded repeat as it, and the checker imports it from there.

### How PatternShapeChecker Reads A Pattern

PatternShapeChecker.findRepeats (Search, new) splits the pattern into tokens with one global RegExp and String.matchAll (JavaScript). Leftmost alternatives win, in this order:

1. An escape, `\` and the character after it. `\*` is a literal star, and `\d` an atom.
2. A character class, `[` to its first unescaped `]`. A `*` inside one is a literal. JavaScript reads `[]` as an empty class and `[^]` as any character, without the u flag, and so does the token.
3. A group opening: `(`, `(?:`, `(?=`, `(?!`, the two lookbehind openings, `(?<name>`, or an inline modifier group such as `(?i:` or `(?i-m:`. Its `?` is not a quantifier.
4. A group closing, `)`.
5. A quantifier: `*`, `+`, `?`, `{n}`, `{n,}` or `{n,m}`, with an optional lazy `?`. A `{` that opens none of these is a literal, as JavaScript reads it without the u flag.
6. Any other single character. This alternative and the escape's both match a line terminator, so a newline between `)` and a quantifier is a token of its own.

Each quantifier token becomes a PatternRepeat (Search, new), following a group when the token before it is `)`. A quantified lookahead, such as `(?=a)*`, which JavaScript allows without the u flag, is therefore refused as a repeated group. A scratch test on this branch confirmed both readings.

PatternShapeChecker.findRefusalReason runs after NoteGrep.compiled (Search) has accepted the pattern, so it reads only valid JavaScript syntax. A pattern that is invalid and also breaks a rule gets the invalid message. TagReader.compiled (Search) calls it before compiling; the order there changes nothing, since the token RegExp cannot throw on any string.

The product multiplies every repeat's choices across the whole pattern, alternation branches and lookarounds included. That refuses a little more than the engine needs, and keeps the code to one reduce.

### The Refusal Texts

Each names the pattern, the rule it broke, and what to send instead. A repeated group is checked first, so `(\w+\s?)+$`, which breaks both rules, names the group.

```text
(\w+\s?)+$ repeats a group (a group followed by *, +, ? or {...}), which can freeze the search. Drop the repeat after the group, or search for the plain words.
```

```text
.*\s.*dentist has repeats whose choices multiply to 2500, past 50, which can freeze the search: *, + and {n,} count 50, {n,m} counts m-n+1, ? counts 2 and {n} counts 1. Keep one *, + or range and no other repeat with a choice, use fixed counts such as \d{4}, which count 1, or search for the plain words.
```

Neither text writes a lookbehind's syntax: the obsidianmd/regex-lookbehind lint rule can read either lookbehind opening in a string literal as a lookbehind. The token RegExp matches the lookbehind openings as `<[=!]` after `(?`, which the rule does not read as one.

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

The pattern's description in src/engine/tools/schemas/search-tool-schemas.ts becomes origin/main's two sentences plus one. The block is the runtime text, so the source escapes each backslash:

```text
A JavaScript regular expression, matched case-insensitively across the whole note. Plain text works: most searches need no special characters. Search refuses a pattern that repeats a group, such as (ab)+ or (ab){2}, or whose repeats' choices multiply past 50, counting *, + and {n,} as 50, {n,m} as m-n+1, ? as 2 and {n} as 1, so .*a.*b and .{0,20}.{0,20}a are refused while .*a, .{0,20}a and \d{4}-\d{2} pass.
```

grep_notes's own description does not change. The refusal text says what to send instead, so the model meets that after the fact.
