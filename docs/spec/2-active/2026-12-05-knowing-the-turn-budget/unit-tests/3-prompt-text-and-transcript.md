---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: The Prompt Text And The Transcript

The grepping rule, the miss message, and how a step records its budget.

## SearchSection

src/model/prompt/tests/system-prompt.test.ts, under "when search is enabled".

### rules

```text
search enabled
  tells the model to list the tags once before its first topic grep
  tells it to add a branch as its prefix, without the #
  exempts a grep for a date, a path or a heading from the listing
  tells it to grep the whole span in one call for the word and its synonyms
  tells it to answer from that grep rather than read the span to make sure of it
  still sends a question no word stands for to read the notes
  sends a judgement question to a reflection tag, kept out of a word alternation
  keeps the rule to list tags before suggesting one
search disabled
  carries no Grepping block, so the release 3 fixture holds
```

## SearchReport

src/engine/tests/harness-tools-grep.test.ts, which already asserts both miss strings through grep_notes. src/search/tests/search-report.test.ts covers only globs.

### ofGrep

```text
an unscoped grep finding nothing
  suggests one more grep of the words a note would use, as one alternation
  offers globbing and reading the notes as the other way
a scoped grep finding nothing
  names the notes read and the scope, as today
  suggests one more grep of that span, or reading those notes
a grep that found notes
  returns the rows unchanged
```

## TranscriptRepository

src/session/transcript/tests/transcript-repository.test.ts.

### recordCall

```text
a call recorded with a budget
  keeps the budget on the step
  adds no date message version when only the count changed
a call recorded without one
  keeps the step's budget null
```

## TranscriptTurnStep

src/session/transcript/tests/transcript.test.ts.

### request

```text
a step with room left
  writes "- budget: 14 of 20 calls left" under the cited parts
a step running low
  writes "- budget: 3 of 20 calls left, told to answer now"
a step recorded without a budget
  writes no budget line
```
