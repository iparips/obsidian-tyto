---
created: 2026-12-16
updated: 2026-12-16
---

# Test Coverage: Stopping A Search Pattern That Would Freeze Obsidian

Every branch the build adds is covered directly, and every case in the design's test plan has a test. Each timing and refusal test was run red against the build with the check disabled: all six failed, the timing ones at 3.9 to 5.1 seconds on Node 24.

Legend: [y] covered directly, [n] not covered, [i] covered indirectly.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Service["SearchToolsService [Engine]<br/>Responsibility: turns a failed grep into a Refusal, unchanged"]
    Grep["NoteGrep [Search]<br/>find: refuses a refused shape after compiling"]
    Tags["TagReader [Search]<br/>compiled: null for a refused shape"]
    Checker["PatternShapeChecker [Search, new]<br/>findRefusalReason, findRepeats"]
    Repeat["PatternRepeat [Search, new]<br/>buildFromQuantifier, and CHOICE_LIMIT"]

    Service --> Grep
    Service --> Tags
    Grep --> Checker
    Tags --> Checker
    Checker --> Repeat
```

Arrows: uses-relationship (client to supplier).

## PatternRepeat (Search, new)

### buildFromQuantifier

```text
buildFromQuantifier(quantifier, followsGroup)
  [y] starts with ? -> 2
  [y] * or + -> CHOICE_LIMIT
  [y] {n} -> 1
  [y] {n,} -> CHOICE_LIMIT
  [y] {n,m} -> m - n + 1
  [y] a lazy ? after any of these -> as its greedy form
  [y] keeps followsGroup
```

- src/search/tests/pattern-repeat.test.ts: one test per row above.

Gaps: none.

## PatternShapeChecker (Search, new)

### findRefusalReason

```text
findRefusalReason(pattern)
  repeats = findRepeats(pattern), one token per match:
    [y] escape, so \* and \. are no quantifier
    [y] character class, including [] and quantifier characters inside it
    [y] group opening: (?: (?= (?<= (?<name> (?i:, so its ? is no quantifier
    [y] group closing ), marking the next quantifier as following a group
    [y] quantifier, greedy or lazy
    [y] a brace that opens no count, as a literal
  [y] any repeat follows a group -> the repeated-group text, checked first
  [y] product of choices over CHOICE_LIMIT -> the choices text, naming the product
  [y] otherwise null
```

- src/search/tests/pattern-shape-checker.test.ts: 15 allowed, 6 refused as a repeated group and 11 refused on choices, each case in the design's list. Two tests pin the full text of each refusal.

Gaps: none. The `(?<=` opening is covered only by an allowed case, so a regression that dropped it would turn `(?<=x).*a` into a product of 100 and fail that case.

## NoteGrep (Search)

### find

```text
find(request, order)
  [y] NoteGrep.compiled is null -> NoteGrep.invalid, even when the shape is refused too
  [y] PatternShapeChecker.findRefusalReason not null -> Outcomes.failure('apply', reason)
  [y] otherwise as today, including one range under the cap
```

- src/search/grep/tests/note-grep.test.ts: the invalid-and-refused case, two timing tests, the group refusal's reason, and `.{0,20}dentist` finding its note.
- src/engine/tools/tests/harness-tools-grep.test.ts: `.*.*.*z` reaches the model as a refusal naming its product.

Gaps: the choices refusal's reason is asserted at the harness, not in NoteGrep's own file. It shares the refusal branch the group test covers, so a second NoteGrep test would cover the same branch twice.

## TagReader (Search)

### compiled

```text
compiled(pattern)
  [y] PatternShapeChecker.findRefusalReason not null -> null, so no tag lists
  [y] otherwise compile as today, null when it throws
```

- src/search/tests/tag-reader.test.ts: `(a+)+b` over a tag of 26 a's in under a second, and `(a)+b` listing no `#ab` though RegExp would match it.

Gaps: none.

## grep_notes's Pattern Description

No test, as the design planned: the schema is a constant. The eval run the build asks for judges it.
