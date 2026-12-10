---
created: 2026-12-10
updated: 2026-12-10
---

# Unit Tests: Search And Prompt

## NoteExcerpt

### around

src/search/tests/note-excerpt.test.ts (new). It gains its first direct tests, since its window moves into a helper it shares.

```text
a match in the middle of a long note
  cuts 100 characters before it, 200 wide, with an ellipsis at both ends
a match near the start
  starts at 0 with no leading ellipsis
a match near the end
  stops at the note's end with no trailing ellipsis
```

### countMatchesOutside

src/search/tests/note-excerpt.test.ts (new).

```text
window = around's window for matches[0].index
count matches not wholly inside [start, end)
```

```text
one match
  counts none outside
two matches within 100 characters
  counts none outside
two matches over 350 characters apart
  counts one outside
a match straddling the window's end
  counts it outside
the first match near the note's start
  uses the window clamped at 0, as around does
```

## SearchHit

### describe

src/search/tests/search-hit.test.ts (new).

```text
no match outside the excerpt
  reads PATH (2 matches): EXCERPT, as before
some matches outside, undated
  reads PATH (3 matches, 2 outside the excerpt): EXCERPT
one match outside, dated
  reads PATH (2026-10-22, 2 matches, 1 outside the excerpt): EXCERPT
```

## NoteGrep

### find

src/search/tests/note-grep.test.ts, existing file.

```text
a note whose second match is past its excerpt
  carries one match outside the excerpt on its hit
a note whose matches all sit in its excerpt
  carries none outside
a paths_only grep
  carries none outside
```

## TagReader

### findTagsMatching

src/search/tests/tag-reader.test.ts, existing file. The existing case matching ^walk without its # stays.

```text
filter tags where the pattern tests the tag with its # or without it
```

```text
a pattern beginning with #
  matches the tag and every tag beneath it: #reflection lists reflection and reflection/gratitude
a pattern anchored before the #
  matches: ^#reflection lists reflection
a pattern with no #
  matches as before
a pattern matching neither form
  returns none
```

## SearchSection

### build

src/model/prompt/tests/system-prompt.test.ts, existing file, under when search is enabled. Each asserts a substring from [../design/5-prompt.md](../design/5-prompt.md). The existing assertions stay green unchanged.

```text
the grepping rule
  says a tag's grep returns the lines carrying tags beneath it
  says never to grep a tag beneath one already grepped over the same span
  keeps a reflection tag out of the word alternation's matching-tags rule
  scopes answering from the grep to a question a word answers
  sends a list-and-read only where the vault has no reflection tag
  asks a judgement question for the tag grep and a word grep in the same step
  reads every note in one read_note call under 30, and answers from excerpts at 30 or more
  reads in full a row with matches outside its excerpt
  ends a judgement answer on the count of notes neither grep returned
the answer rules
  speak to the user as you and to others by name
  keep a note's own voice in text written into it
search off
  produces the release 3 prompt, as before
```
