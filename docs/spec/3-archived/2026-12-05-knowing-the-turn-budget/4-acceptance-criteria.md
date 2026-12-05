---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: Acceptance Criteria

## Setup

- A Mistral API key. Every run below is paid for, so confirm before starting one.
- The sample vault in evals/vault, unchanged
- For the last check, a real vault with at least two months of dated journal notes

### The failing case passes

```gherkin
Given the change is built
When  the tester runs EVAL_CASE=challenges-last-month EVAL_RUNS=5 bun run evals --report
Then  results.json shows the case passed, at four or more runs of five
And   no failed run's transcript shows the model reading the span note by note after a grep matched
```

A run that still ends on a tool call written as text is the out-of-scope correction allowance, not this change.

### The other question cases hold

```gherkin
Given the change is built
When  the tester runs every case in questions-about-my-notes at five runs each
Then  reflections-summary, mornington-walk and massage-therapist pass as they did before the change
And   each spends at most one call more than before, the tag listing
```

A grep of reflect or of the reflection tag is a fair route for reflections-summary, since each hit's excerpt is the reflection line. A failure citing fewer than seven notes means the grep was trimmed or the answer read short.

### A tag reaches what the words miss

```gherkin
Given the change is built, with the seed case recovery-by-tag
When  the tester runs EVAL_CASE=recovery-by-tag EVAL_RUNS=5 bun run evals --report
Then  results.json shows it passed, at four or more runs of five
And   each run's transcript shows list_tags before the first topic grep, and health/ in that grep's pattern
```

### A span too large is answered in part

```gherkin
Given a real vault with two months of journal notes
When  the tester asks "What did I find hard this year"
Then  the turn ends with an answer rather than the ran-out message
And   the reply says which notes or weeks it did not search
And   the transcript's budget line reads "told to answer now" from the turn step after the threshold was crossed
```

The judgement is whether the reply is honest about its reach. A reply claiming the whole year from a partial search fails, even though the turn ended answered.
