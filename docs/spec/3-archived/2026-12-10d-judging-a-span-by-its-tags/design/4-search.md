---
created: 2026-12-10
updated: 2026-12-10
---

# Grep Rows And Matching Tags

## Matches Outside The Excerpt

A row keeps its one excerpt around the first match (D5). It gains a count of the note's matches the excerpt does not wholly show.

- A match is inside when it starts at or after the excerpt window's start and ends at or before its end. One straddling an edge is outside, since its text is not all shown.
- The window is the one NoteExcerpt.around cuts: 100 characters before the first match, 200 wide, clamped to the note. One private helper computes it for both methods, so the count cannot drift from the excerpt.
- A paths_only grep has no excerpt, so its hits carry 0 and describePath is unchanged.

| Row                   | Today                                             | New                                                                      |
| --------------------- | ------------------------------------------------- | ------------------------------------------------------------------------ |
| All matches inside    | Notes/a.md (2 matches): ...                       | unchanged                                                                |
| Some outside, undated | Notes/a.md (3 matches): ...                       | Notes/a.md (3 matches, 2 outside the excerpt): ...                       |
| One outside, dated    | Week-43/10-22-Thu.md (2026-10-22, 2 matches): ... | Week-43/10-22-Thu.md (2026-10-22, 2 matches, 1 outside the excerpt): ... |

The prompt rule that reads this row is in [5-prompt.md](5-prompt.md).

### src/search/note-excerpt.ts (existing, a method added)

```typescript
// How many matches fall outside the window around(content, matches[0].index) cuts.
static countMatchesOutside(content: string, matches: readonly RegExpMatchArray[]): number
```

### src/search/models/search-hit.ts (existing, a parameter appended)

```typescript
constructor(
  readonly path: string,
  readonly score: number,
  readonly excerpt: string,
  readonly date: NoteDate | null = null,
  readonly matchesOutsideExcerpt: number = 0,
)
```

describe() renders the tally as `3 matches, 2 outside the excerpt` where matchesOutsideExcerpt is above 0, after the date where there is one. NoteGrep.scan (Search) passes NoteExcerpt.countMatchesOutside, or 0 for a paths_only request.

## Matching Tags Compared With And Without The Hash

findTagsMatching (Search) tests each tag both with its # and without it (D3). getAllTags returns tags with their #, so today only the stripped form is tested.

| Pattern      | Today                   | New                                 |
| ------------ | ----------------------- | ----------------------------------- |
| reflection   | reflection and children | unchanged                           |
| #reflection  | none                    | reflection and every tag beneath it |
| ^reflection  | reflection and children | unchanged                           |
| ^#reflection | none                    | reflection and every tag beneath it |
| #health/     | none                    | every tag beneath health            |

The comment above the method changes to say with or without its #. The predicate is a private static beside it, so the filter reads as one call.

### Why the child-tag rule holds for body tags

A tag written in a note's body is the text #reflection/gratitude, which contains #reflection. So a grep for #reflection, or for reflection, returns every line carrying a child. A tag held only in properties is written without its #; the existing rule to grep a tag without its # covers it, and the assumption in [../decisions/1-index.md](../decisions/1-index.md) owns the case where a vault keeps reflection tags there.
