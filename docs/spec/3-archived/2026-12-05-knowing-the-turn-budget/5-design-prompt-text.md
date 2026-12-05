---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: The Prompt Text

The exact text the model reads, since the text is the behaviour. Where the budget message comes from is in [5-design-budget-line.md](5-design-budget-line.md).

## The Budget Message

BudgetMessage.build (Model Prompt, new) writes two lines. The first is the same in both states, built from one template; only the second varies. The numbers are the TurnBudget fields, shown here for a turn of 20 with 6 spent.

```text
This turn has 14 of its 20 calls left. The first tool call in a reply costs 1, and each further call in the same reply costs 0.5, so batch the calls you already know you need.
```

The second line with room left:

```text
If what the question covers will not fit in what is left, search what fits, answer from it, and say what you did not search.
```

The second line running low, at 3 left or fewer:

```text
That is about to run out. Stop searching, answer now from what you already have, and say what you did not search or did not finish.
```

The wording names no tool, because the message reaches a turn with search off as well. A turn that edits reads "did not finish"; one that searches reads "did not search".

## The Grepping Rule

SearchSection (Model Prompt) replaces its Grepping block with the lines below. The block sits only in a search-enabled prompt, so the release 3 fixture is untouched.

```text
Grepping:
- Before the first grep for a topic in a turn, list the vault's tags once with
  list_tags and no filter. Add the tags that bear on the question to that grep
  and every later one this turn, each without its #, so a tag in a note's
  properties matches too. For a branch of a hierarchy add its prefix, such as
  health/, rather than each tag under it. A grep for a date, a path or a heading
  is not a topic grep and needs no listing.
- A question carrying a word the notes would use, such as what did I find
  challenging, greps the whole span it asks about in one call. Make the pattern
  one alternation of the word's stem, its near forms, the words a note would use
  instead, and the tags you added: challeng|hard|difficult|struggl|tough.
- Answer from what that grep found, with answer_from_search, rather than reading
  the rest of the span to make sure of it. Say which span you searched and the
  words you searched for, so the user can ask again in other words.
- Grep finds words, not what the notes are about. A question no word stands
  for, such as highlights, how a week went or a summary of a span, has nothing
  to grep for: glob for the notes it covers and read them with read_note.
- Where the listing has a tag the vault puts on its reflections, such as
  reflection, a question asking for a judgement greps the span for that tag
  alone instead: each hit is a line where the user wrote how something went.
  That covers highlights or how a week went, and challenges a word grep missed.
  Never add it to a word's alternation: it tags nearly every entry, and its hits
  crowd the word's own matches out of the result.
- No match means the word is not in those notes. Read the notes, or grep for a
  different word they would use; never send the same grep again.
```

The "Grep finds words" and "No match" bullets are today's, with "a summary of a span" added to the examples and the opening clause reworded to match the bullet above it. The prompt says "make sure of it" rather than "confirm it", because a system prompt test bars the word confirm, which a retired mechanism used.

### The reflection tag

A judgement question is often answered where the user wrote how something went, and a vault may tag those lines. The bullet names reflection as an example rather than a rule, since the prompt reaches vaults without that tag.

The tag stays out of a word's alternation because NoteGrep (Search) returns ten hits with excerpts. A month carries about thirty reflection lines, so `challeng|hard|reflection` would fill the ten with entries the word never matched and could cut the swim. Grepped alone, it returns the reflection lines a summary or highlights question wants, and says when the span was trimmed.

### Beside the tagging rule

The Tagging block is unchanged. Its first rule lists tags before suggesting one; the grep step lists them before searching. One unfiltered listing serves both in a turn. The step asks for no filter because the filter matches by substring, and a filter built from the user's word misses the tag that does not contain it.

## The Grep Miss Message

SearchReport (Search) narrows WORDS_NOT_TOPICS and both miss strings, since they repeat the rule.

```text
no notes contain <pattern>. Grep matches the words you give it, not what the notes are about: grep once more for the words a note would use instead, as one alternation, or glob for the notes the question covers and read them
no notes in <scope> contain <pattern>; the search read 7 notes there and went no wider. Grep matches the words you give it, not what the notes are about: grep that span once more for the words a note would use instead, as one alternation, or read those notes with read_note
```

## How reflections-summary Still Passes

"Summarise my reflections from last week" carries a word the notes use: every Week-46 daily note ends its reflection line with #reflection. Each route reaches all seven notes.

- The word rule: one grep of Week-46 for reflect, after the tag listing. Each hit row's excerpt is the reflection line itself, so the answer can cite all seven from the grep.
- The reflection tag rule: the same grep, reached through the listing rather than the word. Seven hits fit under the ten-hit cap.
- The summary rule: glob Week-46 and read the seven notes, as today.

Each spends one call more than today, the listing. The case's rationale already leaves the route unchecked.

## The Tag-Only Seed Case

evals/cases/questions-about-my-notes/recovery-by-tag.yaml (new). Its notes come in through given.notes, so the shared vault, evals/modified.yaml and the other cases are untouched. Odile and Ridgeline are invented.

```text
today:     2026-11-19
target:    1 - Journal/Weekly/Week-47/11-19-Thu.md
utterance: What have I done to recover in the last two weeks
```

Answer notes, each the existing daily note with one log line added. Neither line says recover, rest or physio outside its tag:

- 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-45/11-06-Fri.md: "- Odile at Ridgeline, two new calf exercises #health/physio"
- 1 - Journal/Weekly/Week-47/11-17-Tue.md: "- Back to Ridgeline, Odile added a balance drill #health/physio"

Decoys and fair finds:

- 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-30-Fri.md gains "- First visit to Odile at Ridgeline, she assessed the left calf #health/physio". It is outside the two weeks.
- The Dmitri and Ana massages, #health/massage, are outside the span too.
- The Priya massage on 11-11 and the rest day on 11-08 are inside it. Naming them is fair, so neither is checked.

```yaml
then:
  tool_calls:
    no_edit: true
  conversation:
    ending: answered
    answer:
      contains: Odile
      sources:
        - '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-45/11-06-Fri.md'
        - '1 - Journal/Weekly/Week-47/11-17-Tue.md'
```

The case asserts the result, not the route, per docs/developer/evals/5-writing-a-case.md. A model that guesses physio as a word for recovery reaches both notes without the listing, and that answer is right. Whether the listing and the health/ branch did the work is the transcript check in [4-acceptance-criteria.md](4-acceptance-criteria.md).

The case cannot assert a decoy's absence either: answer checks only what must appear. The rationale lists the decoy by path so a failing run can be read by hand.
