---
created: 2026-12-10
updated: 2026-12-10
---

# Test Coverage: Search

## TagReader (Search)

### findTagsMatching

```text
findTagsMatching(pattern)
  [y] pattern will not compile -> empty result
  [y] keep a tag when the pattern matches it without its #     (^walk)
  [y] keep a tag when the pattern matches it with its #         (#reflection, ^#reflection)
  [y] none matches -> empty result
  [y] cap at ten, total counts all
```

- src/search/tests/tag-reader.test.ts: matches a tag and every tag beneath it when the pattern begins with #; matches a pattern anchored before the #; matches against the name without its #; returns an empty result when no tag matches

Gaps: none.

## NoteExcerpt (Search)

### around

```text
around(content, offset)
  [y] window starts 100 before the offset, clamped at 0
  [y] window ends 200 later, clamped at the note's end
  [y] ellipsis at each end not reached
```

- src/search/tests/note-excerpt.test.ts: the middle, near-start and near-end cases

Gaps: none.

### countMatchesOutside

```text
countMatchesOutside(content, matches)
  window = around's window for matches[0]
  [y] a match wholly inside counts none
  [y] a match past the window counts one
  [y] a match straddling the window's end counts one
  [y] the window clamped at 0 for a first match near the start
```

- src/search/tests/note-excerpt.test.ts: one match; two within 100 characters; two over 350 apart; a straddling match; the clamped window

Gaps: none.

## SearchHit (Search)

### describe

```text
describe()
  [y] no match outside -> PATH (N matches): EXCERPT
  [y] some outside, undated -> (N matches, K outside the excerpt)
  [y] some outside, dated -> (DATE, N matches, K outside the excerpt)
```

- src/search/tests/search-hit.test.ts: one test per row

Gaps: none.

## NoteGrep (Search)

### scan

```text
scan(file)
  [y] paths_only -> outside 0
  [y] otherwise -> NoteExcerpt.countMatchesOutside
```

- src/search/tests/note-grep.test.ts: carries one match outside the excerpt on its hit; carries none outside for a paths_only grep; carries none outside where matches sit in the excerpt

Gaps: none.
