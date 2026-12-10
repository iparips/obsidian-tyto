---
created: 2026-12-10
updated: 2026-12-10
---

# The Search Section's Changed Rules

Every changed or added line of SearchSection.rules (Model Prompt), in full and in place. Lines not shown are unchanged. The release-3 fixture is untouched: the section appears only where search is on, and release-3-prompt.txt holds no grep or read_note line.

## Grepping, In Order

The matching-tags bullet is unchanged. A new bullet follows it:

```typescript
'- A grep for a tag already returns every line carrying a tag beneath it:',
'  reflection matches reflection/wins and reflection/gratitude, and its matching',
'  tags list them. Never grep a tag beneath one you already grepped over the same',
'  span, whatever matching tags showed you: its lines are in the result you have.',
```

The word-alternation bullet keeps its first three lines and changes its last two:

```typescript
"  a note would use instead, and any tag a grep's matching tags showed you other",
'  than a reflection tag, which keeps a grep of its own:',
'  challeng|hard|difficult|struggl|tough.',
```

The last-time, exclusion and grep-without-exclusion bullets are unchanged. The answer-from-the-grep bullet is scoped to a question a word answers:

```typescript
'- For a question a word answers, answer from what its grep found with',
'  answer_from_search, rather than reading the rest of the span to make sure of it.',
'  Say which span you searched and the words you searched for, so the user can',
'  ask again in other words.',
```

The no-word bullet gives way to the reflection rule where the vault has a reflection tag. Its last two lines keep the wrapped string the existing test asserts, from list the span's notes to read_note:

```typescript
'- Grep finds words, not what the notes are about. A question no word stands',
'  for, such as highlights, how a week went or a summary of a span, has nothing',
'  to grep for. Where the vault has no reflection tag for the rule below to use,',
"  list the span's notes with a paths_only grep for . with from and",
'  to, and read them with read_note.',
```

The reflection-tag bullet is replaced. Never add it to a word's alternation stays word for word:

```typescript
'- Where list_tags shows a tag the vault puts on its reflections, such as',
'  reflection, a question asking for a judgement, such as highlights or how a',
'  week went, greps the span for that tag alone: each hit is a line where the',
'  user wrote how something went, including challenges a word grep missed.',
"  Never add it to a word's alternation: it tags nearly every entry, and its hits",
"  crowd the word's own matches out of the result. In the same step, grep the",
'  span once more for one alternation of the words such a line would use, such',
'  as grateful|enjoy|happy|fun|highlight for highlights, to reach an entry the',
'  user left untagged. List the tags once for such a question, since no word of',
'  it would match the tag.',
```

Three bullets follow it, before the unchanged no-match bullet:

```typescript
"- Read what a judgement question's two greps returned before judging it. Where",
'  they returned fewer than 30 notes between them, read every one in a single',
'  read_note call with paths, then answer from the notes rather than the',
'  excerpts. Where they returned 30 or more, answer from the excerpts.',
'- A row reading (3 matches, 2 outside the excerpt) holds more than its excerpt',
'  shows. Read such a note in full before judging what it says.',
"- End a judgement question's answer with one line counting the span's notes",
'  that neither grep returned, out of the notes the span line says were searched:',
'  10 of the 24 notes matched neither search and were not read.',
```

## Answering

One rule follows the line ending "listing every note path the answer drew on." (search-section.ts:156-157):

```typescript
'Speak to the user as you, and to the people in their notes by name: you met Jon',
'for lunch, never he met Jon or the user met Jon. This holds for answers; text',
'you write into a note keeps the voice the note is written in.',
```

## Why Every Existing Case Should Still Pass

| Case                   | Question kind        | What the new rules change                                                |
| ---------------------- | -------------------- | ------------------------------------------------------------------------ |
| challenges-last-month  | a word, challenging  | nothing: the word rules hold, and swim stays the answer                  |
| recovery-by-tag        | a word, recover      | the child-tag bullet; health/physio is not beneath a tag already grepped |
| reflections-summary    | a judgement, summary | tag and word greps find the seven Week-46 notes, all tagged; all read    |
| mornington-walk        | a word, Mornington   | read_note sends paths                                                    |
| last-mornington-walk   | the last time        | read_note sends paths                                                    |
| massage-therapist      | a word, massage      | read_note sends paths                                                    |
| The other three groups | edits and follow-ups | read_note sends paths, and write_note still finds the read               |

The suite cannot judge this. The build runs the Evals workflow in GitHub Actions on the branch, per CLAUDE.md, and reads every questions-about-my-notes run log.
